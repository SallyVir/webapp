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
    const [showNewPwd, setShowNewPwd] = useState(false);
    const [showConfirmPwd, setShowConfirmPwd] = useState(false);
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

        // Xóa phiên đăng nhập hiện tại và cập nhật lại trạng thái Header
        localStorage.removeItem('user');
        window.dispatchEvent(new Event('storage'));

        // Hiển thị thông báo ngắn rồi chuyển hướng ra trang đăng nhập
        setPwdMsg('Đổi mật khẩu thành công! Đang chuyển hướng về trang đăng nhập...');
        setTimeout(() => {
            navigate('/login', { replace: true });
        }, 1500);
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
                                            <div className="input-group border rounded-1 overflow-hidden">
                                                <input
                                                    type={showNewPwd ? 'text' : 'password'}
                                                    className="form-control py-2 border-0 shadow-none"
                                                    value={newPassword}
                                                    onChange={(e) => setNewPassword(e.target.value)}
                                                    required
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setShowNewPwd(!showNewPwd)}
                                                    className="btn bg-white border-0 shadow-none text-muted d-flex align-items-center"
                                                    title={showNewPwd ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                                                >
                                                    {showNewPwd ? (
                                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                                                            <circle cx="12" cy="12" r="3"></circle>
                                                        </svg>
                                                    ) : (
                                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                                                            <line x1="1" y1="1" x2="23" y2="23"></line>
                                                        </svg>
                                                    )}
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="row mb-4 align-items-center">
                                        <label className="col-sm-3 col-form-label text-muted">Nhập lại mật khẩu</label>
                                        <div className="col-sm-9">
                                            <div className="input-group border rounded-1 overflow-hidden">
                                                <input
                                                    type={showConfirmPwd ? 'text' : 'password'}
                                                    className="form-control py-2 border-0 shadow-none"
                                                    value={confirmPassword}
                                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                                    required
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setShowConfirmPwd(!showConfirmPwd)}
                                                    className="btn bg-white border-0 shadow-none text-muted d-flex align-items-center"
                                                    title={showConfirmPwd ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                                                >
                                                    {showConfirmPwd ? (
                                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                                                            <circle cx="12" cy="12" r="3"></circle>
                                                        </svg>
                                                    ) : (
                                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                                                            <line x1="1" y1="1" x2="23" y2="23"></line>
                                                        </svg>
                                                    )}
                                                </button>
                                            </div>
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