import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../../components/common/Button';
import { saveArticleService } from '../../../services/saveArticleService';
import type { SaveArticle } from '../../../types/saveArticle';
import { formatPubDate } from '../../../utils/formatters';
import { useArticlesByIds } from '../hooks/useArticlesByIds';

function toTime(value?: string): number {
    const t = new Date(value ?? '').getTime();
    return Number.isNaN(t) ? 0 : t;
}

export default function SavedArticlesSection({ userId }: { userId: number }) {
    const navigate = useNavigate();
    const [saved, setSaved] = useState<SaveArticle[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [removingId, setRemovingId] = useState<number | null>(null);

    useEffect(() => {
        let cancelled = false;
        setLoading(true);
        setError('');

        saveArticleService
            .getSavedArticles(userId)
            .then((list) => {
                if (cancelled) return;
                const sorted = (Array.isArray(list) ? [...list] : []).sort(
                    (a, b) => toTime(b.save_at) - toTime(a.save_at) || b.id - a.id
                );
                setSaved(sorted);
            })
            .catch(() => {
                if (!cancelled) {
                    setSaved([]);
                    setError('Không tải được danh sách tin đã lưu.');
                }
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [userId]);

    const ids = [...new Set(saved.map((s) => Number(s.article_id)))];
    const { articles, loading: articlesLoading } = useArticlesByIds(ids);

    const handleRemove = async (item: SaveArticle) => {
        if (!window.confirm('Bỏ lưu bài viết này?')) return;
        setRemovingId(item.id);
        try {
            await saveArticleService.removeSavedArticle(item.id);
            setSaved((prev) => prev.filter((s) => s.id !== item.id));
        } catch {
            setError('Bỏ lưu thất bại. Vui lòng thử lại.');
        } finally {
            setRemovingId(null);
        }
    };

    return (
        <>
            <h4 className="text-uppercase fw-normal text-dark mb-4">TIN ĐÃ LƯU</h4>

            {error && <div className="alert alert-danger py-2 small">{error}</div>}

            {loading ? (
                <p className="text-muted">Đang tải...</p>
            ) : saved.length === 0 ? (
                <p className="text-muted">Chưa có bài viết nào được lưu.</p>
            ) : (
                <div className="d-flex flex-column">
                    {saved.map((item) => {
                        const article = articles[Number(item.article_id)];
                        const image = article?.thumb || article?.image;
                        const title =
                            article?.title ??
                            (articlesLoading ? 'Đang tải...' : `Bài viết #${item.article_id}`);

                        return (
                            <div
                                key={item.id}
                                className="d-flex gap-3 py-3 border-bottom align-items-center"
                                style={{ cursor: 'pointer' }}
                                onClick={() => navigate(`/articles/${item.article_id}`)}
                            >
                                {image ? (
                                    <img
                                        src={image}
                                        alt={title}
                                        className="flex-shrink-0"
                                        style={{ width: '120px', height: '80px', objectFit: 'cover' }}
                                    />
                                ) : (
                                    <div
                                        className="bg-light flex-shrink-0"
                                        style={{ width: '120px', height: '80px' }}
                                    />
                                )}

                                <div className="flex-grow-1">
                                    <h6 className="fw-bold text-dark mb-1" style={{ lineHeight: 1.4 }}>
                                        {title}
                                    </h6>
                                    <small className="text-muted">
                                        Đã lưu lúc {formatPubDate(item.save_at)}
                                    </small>
                                </div>

                                <Button
                                    size="sm"
                                    variant="outline-danger"
                                    loading={removingId === item.id}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleRemove(item);
                                    }}
                                >
                                    Bỏ lưu
                                </Button>
                            </div>
                        );
                    })}
                </div>
            )}
        </>
    );
}