import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {userService} from "../../services/userService.ts";

// function generateCaptcha(length = 5) {
//     const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
//     let result = '';
//     for (let i = 0; i < length; i++) {
//         result += chars.charAt(Math.floor(Math.random() * chars.length));
//     }
//     return result;
// }

export default function RegisterPage() {
    // const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [displayName, setDisplayName] = useState('');
    // const [captchaInput, setCaptchaInput] = useState('');
    // const [captchaCode, setCaptchaCode] = useState(() => generateCaptcha());
    // const [agreed, setAgreed] = useState(false);

    const [showPwd, setShowPwd] = useState(false);
    const [showConfirmPwd, setShowConfirmPwd] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const navigate = useNavigate();

    const handleTestRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (password !== confirmPassword) {
            setError('Xác nhận mật khẩu không khớp.');
            return;
        }
        if (!displayName.trim()) {
            setError('Vui lòng nhập tên tài khoản.');
            return;
        }
        // if (captchaInput.trim() !== captchaCode) {
        //     setError('Mã xác thực không chính xác. Vui lòng nhập lại.');
        //     setCaptchaCode(generateCaptcha());
        //     setCaptchaInput('');
        //     return;
        // }
        // if (!agreed) {
        //     setError('Vui lòng đồng ý với Quy Định của toà soạn.');
        //     return;
        // }

        setLoading(true);
        try {
            const res = await userService.register(displayName.trim(), password);

            if(res?.success === false) {
                setError('Dang ky that bai');
                return;
            }

            setSuccess('Tạo tài khoản thành công! Đang chuyển sang trang đăng nhập...');
            setTimeout(() => {
                navigate('/login');
            }, 1000);
        } catch (error) {
            setError('Dang ky that bai');
        } finally {
            setLoading(false);
        }

        // setSuccess('Tạo tài khoản thành công! Đang chuyển sang trang đăng nhập...');
        // setTimeout(() => {
        //     navigate('/login');
        // }, 1000);
    };

    return (
        <div className="container my-5">
            <div
                className="mx-auto bg-white rounded-3 shadow p-4 p-md-5 position-relative border"
                style={{ maxWidth: '460px' }}
            >

                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h4 className="fw-bold text-dark mb-0">Đăng ký</h4>
                    <Link to="/" className="btn-close" aria-label="Close" />
                </div>

                {error && <div className="alert alert-danger py-2 small">{error}</div>}
                {success && <div className="alert alert-success py-2 small">{success}</div>}

                <form onSubmit={handleTestRegister}>

                    {/*<div className="mb-3 position-relative">*/}
                    {/*    <label*/}
                    {/*        className="bg-white px-1 text-muted small position-absolute"*/}
                    {/*        style={{ top: '-9px', left: '12px', fontSize: '12px', zIndex: 1 }}*/}
                    {/*    >*/}
                    {/*        Email*/}
                    {/*    </label>*/}
                    {/*    <input*/}
                    {/*        type="email"*/}
                    {/*        className="form-control py-2 rounded-2"*/}
                    {/*        value={email}*/}
                    {/*        onChange={(e) => setEmail(e.target.value)}*/}
                    {/*        required*/}
                    {/*    />*/}
                    {/*</div>*/}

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

                    <div className="mb-3 position-relative">
                        <label
                            className="bg-white px-1 text-muted small position-absolute"
                            style={{ top: '-9px', left: '12px', fontSize: '12px', zIndex: 1 }}
                        >
                            Xác nhận mật khẩu
                        </label>
                        <div className="input-group">
                            <input
                                type={showConfirmPwd ? 'text' : 'password'}
                                className="form-control py-2 border-end-0 rounded-start-2"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                required
                            />
                            <button
                                type="button"
                                onClick={() => setShowConfirmPwd(!showConfirmPwd)}
                                className="btn bg-white border border-start-0 rounded-end-2 text-muted d-flex align-items-center"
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

                    <div className="mb-3 position-relative">
                        <label
                            className="bg-white px-1 text-muted small position-absolute"
                            style={{ top: '-9px', left: '12px', fontSize: '12px', zIndex: 1 }}
                        >
                            Tên hiển thị khi bình luận
                        </label>
                        <input
                            type="text"
                            className="form-control py-2 rounded-2"
                            value={displayName}
                            onChange={(e) => setDisplayName(e.target.value)}
                            required
                        />
                    </div>

                    {/*<div className="mb-3 border rounded-2 d-flex align-items-center justify-content-between pe-3">*/}
                    {/*    <input*/}
                    {/*        type="text"*/}
                    {/*        className="form-control border-0 shadow-none py-2"*/}
                    {/*        placeholder="Nhập mã xác thực"*/}
                    {/*        value={captchaInput}*/}
                    {/*        onChange={(e) => setCaptchaInput(e.target.value)}*/}
                    {/*        required*/}
                    {/*    />*/}
                    {/*    <span*/}
                    {/*        onClick={() => setCaptchaCode(generateCaptcha())}*/}
                    {/*        title="Bấm để đổi mã khác"*/}
                    {/*        className="fw-bold text-dark user-select-none px-2"*/}
                    {/*        style={{*/}
                    {/*            fontFamily: 'Georgia, serif',*/}
                    {/*            fontSize: '18px',*/}
                    {/*            letterSpacing: '1px',*/}
                    {/*            cursor: 'pointer'*/}
                    {/*        }}*/}
                    {/*    >*/}
                    {/*        {captchaCode}*/}
                    {/*    </span>*/}
                    {/*</div>*/}

                    {/*<div className="form-check mb-4" style={{ fontSize: '13px' }}>*/}
                    {/*    <input*/}
                    {/*        className="form-check-input"*/}
                    {/*        type="checkbox"*/}
                    {/*        id="agreePolicy"*/}
                    {/*        checked={agreed}*/}
                    {/*        onChange={(e) => setAgreed(e.target.checked)}*/}
                    {/*    />*/}
                    {/*    <label className="form-check-label text-muted" htmlFor="agreePolicy">*/}
                    {/*        Đồng ý với{' '}*/}
                    {/*        <a*/}
                    {/*            href="#policy"*/}
                    {/*            onClick={(e) => e.preventDefault()}*/}
                    {/*            className="text-dark text-decoration-underline"*/}
                    {/*        >*/}
                    {/*            Quy Định*/}
                    {/*        </a>{' '}*/}
                    {/*        của toà soạn*/}
                    {/*    </label>*/}
                    {/*</div>*/}

                    <button
                        type="submit"
                        className="btn text-white fw-bold w-100 py-2 text-uppercase rounded-2"
                        style={{
                            background: 'linear-gradient(90deg, #8b2e00 0%, #e31818 100%)',
                            fontSize: '15px',
                            letterSpacing: '0.5px'
                        }}
                    >
                        {loading ? 'ĐANG TẠO TÀI KHOẢN' : 'TẠO TÀI KHOẢN'}
                    </button>

                    <div className="text-center mt-3" style={{ fontSize: '13px' }}>
                        <span className="text-muted">Đã có tài khoản? </span>
                        <Link to="/login" className="text-dark fw-semibold text-decoration-none">
                            Đăng nhập ngay
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
}