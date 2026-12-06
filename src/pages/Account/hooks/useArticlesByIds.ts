import { useEffect, useState } from 'react';
import { articleService } from '../../../services/articleService';
import type { Article } from '../../../types/article';

const cache = new Map<number, Article>();

async function fetchArticle(id: number): Promise<Article | null> {
    const hit = cache.get(id);
    if (hit) return hit;

    try {
        const raw = (await articleService.getArticlesDetail(id)) as unknown as Article | Article[] | null;
        const article = Array.isArray(raw) ? (raw[0] ?? null) : raw;
        if (article) cache.set(id, article);
        return article;
    } catch {
        return null;
    }
}

export function useArticlesByIds(ids: number[]) {
    const key = ids.join(',');
    const [articles, setArticles] = useState<Record<number, Article | null>>({});
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (ids.length === 0) {
            setArticles({});
            setLoading(false);
            return;
        }

        let cancelled = false;
        setLoading(true);

        Promise.all(ids.map(async (id) => [id, await fetchArticle(id)] as const))
            .then((entries) => {
                if (!cancelled) {
                    setArticles(Object.fromEntries(entries) as Record<number, Article | null>);
                }
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [key]);

    return { articles, loading };
}