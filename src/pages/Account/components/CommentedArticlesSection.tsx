import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { commentService } from '../../../services/commentService';
import type { Comment } from '../../../types/comment';
import { useArticlesByIds } from '../hooks/useArticlesByIds';

function toTime(value?: string): number {
    const t = new Date(value ?? '').getTime();
    return Number.isNaN(t) ? 0 : t;
}

export default function CommentedArticlesSection({ userId }: { userId: number }) {
    const navigate = useNavigate();
    const [comments, setComments] = useState<Comment[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        let cancelled = false;
        setLoading(true);
        setError('');

        commentService
            .getCommentsByUser(userId)
            .then((list) => {
                if (cancelled) return;
                const sorted = (Array.isArray(list) ? [...list] : []).sort(
                    (a, b) => toTime(b.comment_time) - toTime(a.comment_time) || b.id - a.id
                );
                setComments(sorted);
            })
            .catch(() => {
                if (!cancelled) {
                    setComments([]);
                    setError('Không tải được danh sách bình luận.');
                }
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [userId]);

    const ids = [...new Set(comments.map((c) => Number(c.article_id)))];
    const { articles, loading: articlesLoading } = useArticlesByIds(ids);

    return (
        <>
            <h4 className="text-uppercase fw-normal text-dark mb-4">TIN ĐÃ BÌNH LUẬN</h4>

            {error && <div className="alert alert-danger py-2 small">{error}</div>}

            {loading ? (
                <p className="text-muted">Đang tải...</p>
            ) : comments.length === 0 ? (
                <p className="text-muted">Chưa có bình luận nào.</p>
            ) : (
                <div className="d-flex flex-column">
                    {comments.map((c) => {
                        const article = articles[Number(c.article_id)];
                        const title =
                            article?.title ??
                            (articlesLoading ? 'Đang tải...' : `Bài viết #${c.article_id}`);

                        return (
                            <div
                                key={c.id}
                                className="py-3 border-bottom"
                                style={{ cursor: 'pointer' }}
                                onClick={() => navigate(`/articles/${c.article_id}#comment-${c.id}`)}
                            >
                                <h6 className="fw-bold text-danger mb-1" style={{ lineHeight: 1.4 }}>
                                    {title}
                                </h6>
                                <p className="mb-1 text-dark">{c.content}</p>
                                <small className="text-muted">
                                    {c.comment_time ? new Date(c.comment_time).toLocaleString('vi-VN') : ''}
                                </small>
                            </div>
                        );
                    })}
                </div>
            )}
        </>
    );
}