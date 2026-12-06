import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../../components/common/Button';
import { saveArticleService } from '../../../services/saveArticleService';
import type { Article } from '../../../types/article';
import type { User } from '../../../types/user';

function getStoredUser(): User | null {
    try {
        const saved = localStorage.getItem('user');
        return saved ? (JSON.parse(saved) as User) : null;
    } catch {
        return null;
    }
}

export default function ArticleActions({ article }: { article: Article }) {
    const navigate = useNavigate();
    const [user] = useState<User | null>(getStoredUser);
    const [saveId, setSaveId] = useState<number | null>(null);
    const [saving, setSaving] = useState(false);
    const [copied, setCopied] = useState(false);
    const [message, setMessage] = useState('');

    const userId = user ? Number(user.id) : null;

    const findSaveId = async (uid: number): Promise<number | null> => {
        const list = await saveArticleService.getSavedArticles(uid);
        const found = Array.isArray(list)
            ? list.find((s) => Number(s.article_id) === article.id)
            : undefined;
        return found ? found.id : null;
    };

    useEffect(() => {
        if (userId === null) return;
        let cancelled = false;
        findSaveId(userId)
            .then((id) => {
                if (!cancelled) setSaveId(id);
            })
            .catch(() => {});
        return () => {
            cancelled = true;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [userId, article.id]);

    const handleToggleSave = async () => {
        if (userId === null) {
            navigate('/login');
            return;
        }
        if (saving) return;

        setSaving(true);
        setMessage('');
        try {
            if (saveId !== null) {
                await saveArticleService.removeSavedArticle(saveId);
                setSaveId(null);
                setMessage('Đã bỏ lưu bài viết.');
            } else {
                await saveArticleService.saveArticle(userId, article.id, article.link);
                setSaveId(await findSaveId(userId));
                setMessage('Đã lưu bài viết. Xem trong Tài khoản > Tin đã lưu.');
            }
        } catch {
            setMessage('Thao tác thất bại. Vui lòng thử lại.');
        } finally {
            setSaving(false);
        }
    };

    const handleCopyLink = async () => {
        try {
            await navigator.clipboard.writeText(window.location.href);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            setMessage('Không sao chép được liên kết.');
        }
    };

    const isSaved = saveId !== null;

    return (
        <div className="my-3">
            <div className="d-flex flex-wrap gap-2">
                <Button
                    size="sm"
                    variant={isSaved ? 'danger' : 'outline-danger'}
                    loading={saving}
                    onClick={handleToggleSave}
                >
                    {isSaved ? 'Đã lưu bài' : 'Lưu bài'}
                </Button>

                <Button size="sm" variant="outline-secondary" onClick={handleCopyLink}>
                    {copied ? 'Đã sao chép liên kết' : 'Sao chép liên kết'}
                </Button>
            </div>
            {message && <small className="text-muted d-block mt-2">{message}</small>}
        </div>
    );
}