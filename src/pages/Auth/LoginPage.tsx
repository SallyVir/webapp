import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {userService} from "../../services/userService.ts";
import { setUser } from "../../store/slices/authSlice.ts";
import {useDispatch} from "react-redux";

export default function LoginPage() {
    const [account, setAccount] = useState('');
    const [password, setPassword] = useState('');
    const [showPwd, setShowPwd] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [msg, setMsg] = useState('');
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const handleTestLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        // const mockUser = {
        //     id: '98023',
        //     name: account.trim() || 'Trần A',
        //     avatar: null,
        //     re_login_code: null,
        //     session_expires_at: null
        // };
        setError('');
        setMsg('');

        if (!account.trim()) {
            setError('Vui lòng nhập tên tài khoản.');
            return;
        }

        setLoading(true);
        try {
            const res = await userService.login(account.trim(), password);

            localStorage.setItem('user', JSON.stringify(res.user));
            dispatch(setUser(res.user));

            setMsg(res.message || 'Đăng nhập thành công! Đang chuyển sang trang cá nhân...');
            setTimeout(() => {
                navigate('/account');
            }, 700);
        } catch (error) {
            setError('Sai tên đăng nhập hoặc mật khẩu.');
        } finally {
            setLoading(false);
        }


        // localStorage.setItem('user', JSON.stringify(mockUser));
        // setMsg('Đăng nhập thành công! Đang chuyển sang trang cá nhân...');
        // setTimeout(() => {
        //     navigate('/account');
        //     window.location.reload();
        // }, 700);
    };

    return (
        <div className="container my-5">
            <div
                className="mx-auto bg-white rounded-3 shadow p-4 p-md-5 position-relative border"
                style={{ maxWidth: '460px' }}
            >
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h4 className="fw-bold text-dark mb-0">Đăng nhập</h4>
                    <Link to="/" className="btn-close" aria-label="Close" />
                </div>
                {error && <div className="alert alert-danger py-2 small">{error}</div>}
                {msg && <div className="alert alert-success py-2 small">{msg}</div>}

                <form onSubmit={handleTestLogin}>
                    <div className="mb-3 position-relative">
                        <label
                            className="bg-white px-1 text-muted small position-absolute"
                            style={{ top: '-9px', left: '12px', fontSize: '12px', zIndex: 1 }}
                        >
                             Tên tài khoản
                        </label>
                        <input
                            type="text"
                            className="form-control py-2 rounded-2"
                            value={account}
                            onChange={(e) => setAccount(e.target.value)}
                            required
                        />
                    </div>

                    <div className="mb-3 position-relative">
                        <label
                            className="bg-white px-1 text-muted small position-absolute"
                            style={{ top: '-9px', left: '12px', fontSize: '12px', zIndex: 1 }}
                        >
                            Mật khẩu tài khoản
                        </label>
                        <div className="input-group">
                            <input
                                type={showPwd ? 'text' : 'password'}
                                className="form-control py-2 border-end-0 rounded-start-2"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                            <button
                                type="button"
                                onClick={() => setShowPwd(!showPwd)}
                                className="btn bg-white border border-start-0 rounded-end-2 text-muted d-flex align-items-center"
                                title={showPwd ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                            >
                                {showPwd ? (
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

                    <div className="d-flex justify-content-between align-items-center mb-4" style={{ fontSize: '13px' }}>
                        <div className="form-check mb-0">
                            <input className="form-check-input" type="checkbox" id="savePwd" />
                            <label className="form-check-label text-muted" htmlFor="savePwd">
                                Lưu mật khẩu
                            </label>
                        </div>
                        <a
                            href="#forgot"
                            onClick={(e) => {
                                e.preventDefault();
                                alert('Tính năng khôi phục mật khẩu sẽ cập nhật sau!');
                            }}
                            className="text-decoration-none"
                            style={{ color: '#0d6efd' }}
                        >
                            Quên mật khẩu
                        </a>
                    </div>

                    <button
                        type="submit"
                        className="btn text-white fw-bold w-100 py-2 text-uppercase rounded-2"
                        style={{
                            background: 'linear-gradient(90deg, #8b2e00 0%, #e31818 100%)',
                            fontSize: '15px',
                            letterSpacing: '0.5px'
                        }}
                    >
                        {loading ? 'ĐANG ĐĂNG NHẬP...' : 'ĐĂNG NHẬP'}
                    </button>

                    <div className="text-center my-3" style={{ fontSize: '13px' }}>
                        <span className="text-muted">Chưa có tài khoản? </span>
                        <Link to="/register" className="text-dark fw-semibold text-decoration-none">
                            Đăng ký ngay
                        </Link>
                    </div>

                    {/*<div className="d-flex align-items-center my-3">*/}
                    {/*    <hr className="flex-grow-1 text-muted" />*/}
                    {/*    <span className="px-3 text-muted small">HOẶC</span>*/}
                    {/*    <hr className="flex-grow-1 text-muted" />*/}
                    {/*</div>*/}

                    {/*<div className="d-flex flex-column gap-2">*/}
                    {/*    <button*/}
                    {/*        type="button"*/}
                    {/*        onClick={handleTestLogin}*/}
                    {/*        className="btn text-white fw-semibold py-2 rounded-2 d-flex align-items-center justify-content-center gap-2"*/}
                    {/*        style={{ backgroundColor: '#d33b2c', fontSize: '14px' }}*/}
                    {/*    >*/}
                    {/*        <span className="fw-bold">G+</span>*/}
                    {/*        <span>|</span>*/}
                    {/*        <span>Đăng nhập bằng Google</span>*/}
                    {/*    </button>*/}
                    {/*    <button*/}
                    {/*        type="button"*/}
                    {/*        onClick={handleTestLogin}*/}
                    {/*        className="btn text-white fw-semibold py-2 rounded-2 d-flex align-items-center justify-content-center gap-2"*/}
                    {/*        style={{ backgroundColor: '#008fe5', fontSize: '14px' }}*/}
                    {/*    >*/}
                    {/*        <span className="fw-bold">Zalo</span>*/}
                    {/*        <span>|</span>*/}
                    {/*        <span>Đăng nhập bằng Zalo</span>*/}
                    {/*    </button>*/}
                    {/*</div>*/}
                </form>
            </div>
        </div>
    );
}