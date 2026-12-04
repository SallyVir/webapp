import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { User } from '../../types/user';
import type { Comment } from '../../types/comment';
import { userService } from '../../services/userService';
import { commentService } from '../../services/commentService';
import AccountSidebar from './components/AccountSidebar';
import ProfileInfoSection from './components/ProfileInfoSection';

export default function AccountPage() {
    const navigate = useNavigate();
    const [user, setUser] = useState<User | null>(() => {
        const saved = localStorage.getItem('user');
        return saved ? JSON.parse(saved) : null;
    });

    const [activeTab, setActiveTab] = useState('profile');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [pwdMsg, setPwdMsg] = useState('');
    const [userComments, setUserComments] = useState<Comment[]>([]);

    useEffect(() => {
        if (!user) {
            navigate('/login', { replace: true });
        }
    }, [user, navigate]);

    useEffect(() => {
        if (user && activeTab === 'commented') {
            commentService.getCommentsByUser(Number(user.id))
                .then((list) => setUserComments(Array.isArray(list) ? list : []))
                .catch(() => setUserComments([]));
        }
    }, [activeTab, user]);

    if (!user) return null;

    const handleChangeInfo = async (newName: string, newAvatar: string) => {
        try {
            await userService.changeInfo(Number(user.id), newName, newAvatar);
        } catch {
        }
        const updated: User = { ...user, name: newName, avatar: newAvatar || null };
        setUser(updated);
        localStorage.setItem('user', JSON.stringify(updated));
        window.dispatchEvent(new Event('storage'));
    };

    const handleChangePassword = async (e: React.FormEvent) => {
        e.preventDefault();
        if (newPassword.length < 6) {
            setPwdMsg('Mật khẩu mới phải có ít nhất 6 ký tự!');
            return;
        }
        if (newPassword !== confirmPassword) {
            setPwdMsg('Mật khẩu nhập lại không khớp!');
            return;
        }
        try {
            await userService.changePassword(Number(user.id), newPassword);
        } catch {
        }
        const updated = { ...user, password: newPassword };
        setUser(updated);
        localStorage.setItem('user', JSON.stringify(updated));

        setNewPassword('');
        setConfirmPassword('');
        setPwdMsg('Đổi mật khẩu thành công!');
        setTimeout(() => setPwdMsg(''), 3000);
    };

    const handleLogout = async () => {
        try {
            await userService.logout(user.name);
        } catch {
        }
        localStorage.removeItem('user');
        window.location.href = '/login';
    };

    return (
        <div className="container my-4">
            <div className="border bg-white">
                <div className="py-3 text-center border-bottom">
                    <h5 className="fw-bold mb-0 text-dark">Thông tin cá nhân</h5>
                </div>

                <div className="row g-0">
                    <AccountSidebar
                        user={user}
                        activeTab={activeTab}
                        onSelectTab={setActiveTab}
                        onUpdateAvatar={(avatar) => handleChangeInfo(user.name, avatar)}
                        onLogout={handleLogout}
                    />

                    <div className="col-12 col-md-9 p-4 p-md-5">
                        {activeTab === 'profile' && (
                            <ProfileInfoSection
                                user={user}
                                onSaveProfile={(name) => handleChangeInfo(name, user.avatar || '')}
                            />
                        )}

                        {activeTab === 'recent' && (
                            <>
                                <h4 className="text-uppercase fw-normal text-dark mb-4">ĐỌC GẦN ĐÂY</h4>
                                <p className="text-muted">Chưa có bài viết nào.</p>
                            </>
                        )}

                        {activeTab === 'commented' && (
                            <>
                                <h4 className="text-uppercase fw-normal text-dark mb-4">TIN ĐÃ BÌNH LUẬN</h4>
                                {userComments.length === 0 ? (
                                    <p className="text-muted">Chưa có bình luận nào.</p>
                                ) : (
                                    <div className="d-flex flex-column gap-3">
                                        {userComments.map((c) => (
                                            <div key={c.id} className="border-bottom pb-3">
                                                <p className="mb-1 text-dark">{c.content}</p>
                                                <div className="d-flex justify-content-between align-items-center">
                                                    <small className="text-muted">
                                                        {c.comment_time ? new Date(c.comment_time).toLocaleString('vi-VN') : ''}
                                                    </small>
                                                    {c.article_link && (
                                                        <a
                                                            href={c.article_link}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            className="text-danger text-decoration-none small fw-semibold"
                                                        >
                                                            Xem bài viết →
                                                        </a>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </>
                        )}

                        {activeTab === 'password' && (
                            <>
                                <h4 className="text-uppercase fw-normal text-dark mb-4">ĐỔI MẬT KHẨU</h4>
                                {pwdMsg && <div className="alert alert-info py-2 mb-4">{pwdMsg}</div>}
                                <form onSubmit={handleChangePassword}>
                                    <div className="row mb-4 align-items-center">
                                        <label className="col-sm-3 col-form-label text-muted">Mật khẩu mới</label>
                                        <div className="col-sm-9">
                                            <input
                                                type="password"
                                                className="form-control rounded-1 py-2"
                                                value={newPassword}
                                                onChange={(e) => setNewPassword(e.target.value)}
                                                required
                                            />
                                        </div>
                                    </div>
                                    <div className="row mb-4 align-items-center">
                                        <label className="col-sm-3 col-form-label text-muted">Nhập lại mật khẩu</label>
                                        <div className="col-sm-9">
                                            <input
                                                type="password"
                                                className="form-control rounded-1 py-2"
                                                value={confirmPassword}
                                                onChange={(e) => setConfirmPassword(e.target.value)}
                                                required
                                            />
                                        </div>
                                    </div>
                                    <div className="text-end mt-4">
                                        <button
                                            type="submit"
                                            className="btn text-white fw-bold px-4 py-2"
                                            style={{ backgroundColor: '#e31818', borderRadius: '6px' }}
                                        >
                                            Cập nhật
                                        </button>
                                    </div>
                                </form>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}