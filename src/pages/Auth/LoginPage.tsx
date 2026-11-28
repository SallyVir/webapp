import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function LoginPage() {
    const [name, setName] = useState('');
    const [password, setPassword] = useState('');
    const [msg, setMsg] = useState('');
    const navigate = useNavigate();

    const handleTestLogin = (e: React.FormEvent) => {
        e.preventDefault();
        const mockUser = {
            id: '98023',
            name: name.trim() || 'Độc giả Tiền Phong',
            avatar: null,
            re_login_code: null,
            session_expires_at: null
        };
        localStorage.setItem('user', JSON.stringify(mockUser));
        setMsg('Đăng nhập thử nghiệm thành công! Đang chuyển hướng...');
        setTimeout(() => {
            navigate('/account');
            window.location.reload();
        }, 800);
    };

    return (
        <div className="container my-5">
            <div className="mx-auto bg-white border rounded-2 overflow-hidden" style={{ maxWidth: '440px' }}>
                <div className="d-flex border-bottom">
                    <div
                        className="flex-fill text-center py-3 fw-bold text-uppercase text-danger border-bottom border-danger border-3"
                        style={{ fontSize: '14px' }}
                    >
                        Đăng nhập
                    </div>
                    <Link
                        to="/register"
                        className="flex-fill text-center py-3 fw-bold text-uppercase text-muted bg-light text-decoration-none"
                        style={{ fontSize: '14px' }}
                    >
                        Đăng ký
                    </Link>
                </div>

                <div className="p-4">
                    <p className="text-muted text-center mb-4" style={{ fontSize: '13px' }}>
                        Đăng nhập tài khoản Báo Tiền Phong để bình luận và theo dõi tin bài
                    </p>

                    {msg && <div className="alert alert-success py-2 small">{msg}</div>}

                    <form onSubmit={handleTestLogin}>
                        <div className="mb-3">
                            <label className="form-label small fw-semibold text-dark">Tên đăng nhập</label>
                            <input
                                type="text"
                                className="form-control rounded-1 py-2"
                                placeholder="Nhập tên tài khoản..."
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                            />
                        </div>

                        <div className="mb-4">
                            <label className="form-label small fw-semibold text-dark">Mật khẩu</label>
                            <input
                                type="password"
                                className="form-control rounded-1 py-2"
                                placeholder="Nhập mật khẩu..."
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            className="btn text-white fw-bold w-100 py-2 text-uppercase"
                            style={{ backgroundColor: '#e31818', borderRadius: '4px', fontSize: '14px' }}
                        >
                            Đăng nhập
                        </button>

                        <div className="text-center mt-3" style={{ fontSize: '13px' }}>
                            <span className="text-muted">Chưa có tài khoản? </span>
                            <Link to="/register" className="text-danger fw-semibold text-decoration-none">
                                Đăng ký ngay
                            </Link>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}