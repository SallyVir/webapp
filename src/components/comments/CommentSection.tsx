import { useCallback, useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { commentService } from '../../services/commentService';
import type { Comment } from '../../types/comment';
import type { User } from '../../types/user';
import CommentItem from './CommentItem';

function getStoredUser(): User | null {
    try {
        const saved = localStorage.getItem('user');
        return saved ? (JSON.parse(saved) as User) : null;
    } catch {
        return null;
    }
}

function toTime(value?: string): number {
    const t = new Date(value ?? '').getTime();
    return Number.isNaN(t) ? 0 : t;
}

export default function CommentSection({
                                           articleId,
                                           articleLink = ''
                                       }: {
    articleId: number;
    articleLink?: string;
}) {
    const location = useLocation();
    const [comments, setComments] = useState<Comment[]>([]);
    const [content, setContent] = useState('');
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [currentUser] = useState<User | null>(getStoredUser);
    const scrolledRef = useRef(false);

    const activeUserId = currentUser ? Number(currentUser.id) : null;

    // URL dạng /articles/12#comment-34 -> làm nổi bật và cuộn tới comment 34
    const highlightId = location.hash.startsWith('#comment-')
        ? Number(location.hash.slice('#comment-'.length))
        : null;

    const loadComments = useCallback(async () => {
        try {
            const list = await commentService.getCommentsByArticle(articleId);
            const sorted = (Array.isArray(list) ? [...list] : []).sort(
                (a, b) => toTime(b.comment_time) - toTime(a.comment_time) || b.id - a.id
            );
            setComments(sorted);
            setError('');
        } catch {
            setComments([]);
            setError('Không tải được ý kiến. Vui lòng thử lại sau.');
        } finally {
            setLoading(false);
        }
    }, [articleId]);

    useEffect(() => {
        loadComments();
    }, [loadComments]);

    useEffect(() => {
        if (!highlightId || loading || scrolledRef.current) return;
        const el = document.getElementById(`comment-${highlightId}`);
        if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            scrolledRef.current = true;
        }
    }, [highlightId, loading, comments]);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (activeUserId === null || !content.trim()) return;

        setSubmitting(true);
        setError('');
        try {
            await commentService.addComment({
                user_id: activeUserId,
                article_id: articleId,
                content: content.trim(),
                article_link: articleLink
            });
            setContent('');
            await loadComments();
        } catch {
            setError('Gửi ý kiến thất bại. Vui lòng thử lại.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleUpdateComment = async (commentId: number, newContent: string) => {
        try {
            await commentService.updateComment(commentId, newContent);
            await loadComments();
        } catch (err) {
            setError('Cập nhật ý kiến thất bại.');
            throw err;
        }
    };

    const handleDeleteComment = async (commentId: number) => {
        if (!window.confirm('Bạn có chắc muốn xóa ý kiến này?')) return;
        try {
            await commentService.deleteComment(commentId);
            await loadComments();
        } catch {
            setError('Xóa ý kiến thất bại.');
        }
    };

    return (
        <div className="my-4">
            <h4 className="text-uppercase fw-normal text-dark mb-3" style={{ letterSpacing: '0.5px' }}>
                Ý KIẾN {comments.length > 0 && <span className="text-muted fs-6">({comments.length})</span>}
            </h4>

            {error && <div className="alert alert-danger py-2 small">{error}</div>}

            {currentUser ? (
                <form onSubmit={handleSubmit}>
                    <div className="border rounded-3 p-3 bg-white position-relative" style={{ borderColor: '#dee2e6' }}>
                        <textarea
                            className="form-control border-0 shadow-none p-0 mb-5"
                            rows={3}
                            placeholder={`Chào ${currentUser.name}, hãy nhập ý kiến của bạn?`}
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            style={{ resize: 'vertical', fontSize: '15px' }}
                            required
                        />
                        <button
                            type="submit"
                            disabled={submitting}
                            className="btn text-white fw-bold text-uppercase position-absolute bottom-0 end-0 m-3 px-3 py-2"
                            style={{ backgroundColor: '#e31818', borderRadius: '6px', fontSize: '13px' }}
                        >
                            {submitting ? 'ĐANG GỬI...' : 'GỬI Ý KIẾN'}
                        </button>
                    </div>
                </form>
            ) : (
                <div className="border rounded-3 p-3 bg-light text-center">
                    <span className="text-muted">Vui lòng </span>
                    <Link to="/login" className="fw-bold text-danger text-decoration-none">
                        đăng nhập
                    </Link>
                    <span className="text-muted"> để gửi ý kiến.</span>
                </div>
            )}

            <div className="mt-3">
                {loading ? (
                    <p className="text-muted">Đang tải ý kiến...</p>
                ) : comments.length === 0 ? (
                    <p className="text-muted">Chưa có ý kiến nào. Hãy là người đầu tiên bình luận.</p>
                ) : (
                    comments.map((item) => (
                        <CommentItem
                            key={item.id}
                            comment={item}
                            currentUserId={activeUserId}
                            highlight={highlightId === item.id}
                            onUpdate={handleUpdateComment}
                            onDelete={handleDeleteComment}
                        />
                    ))
                )}
            </div>
        </div>
    );
}