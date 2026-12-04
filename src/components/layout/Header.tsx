import { useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../store/hooks.ts";
import { setCurrentCategory } from "../../store/slices/categorySlice.ts";
import { setCurrentChannel } from "../../store/slices/channelSlice.ts";
import { articleService } from "../../services/articleService.ts";
import { setArticles } from "../../store/slices/articleSlice.ts";
import React from "react";

export default function Header() {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();

    const categories = useAppSelector((state: any) => state.category.categories);
    const channels = useAppSelector((state: any) => state.channel.channels);
    const currentChannel = useAppSelector((state: any) => state.channel.currentChannel);
    const parentCategories = categories.filter((cat: any) => !cat.parent_id);

    const savedUser = localStorage.getItem('user');
    const currentUser = savedUser ? JSON.parse(savedUser) : null;

    const handleSetCurrent = async (e: React.MouseEvent, cat: any) => {
        e.preventDefault();
        dispatch(setCurrentCategory(cat));
        const matchedChannel = channels.find((ch: any) => ch.category_id === cat.id);
        dispatch(setCurrentChannel(matchedChannel));
        const articlesData = await articleService.getArticlesByCategory(cat.id);
        dispatch(setArticles(articlesData));

        if (cat.id === 1) {
            navigate('/');
        } else {
            navigate(`/categories/${encodeURIComponent(cat.categoryName)}`);
        }
    };

    const handleUserClick = () => {
        if (currentUser) {
            navigate('/account');
        } else {
            navigate('/login');
        }
    };

    return (
        <header className="header">
            <div className="header-top">
                <div className="logo" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
                    <img src={currentChannel.image_url} alt="Channel Logo" />
                </div>

                <div className="header-actions d-flex align-items-center gap-2">
                    <button
                        type="button"
                        className="search-button d-flex align-items-center justify-content-center"
                        onClick={() => navigate('/search')}
                        title="Tìm kiếm"
                        style={{
                            width: '36px',
                            height: '36px',
                            borderRadius: '50%',
                            padding: 0,
                            border: '1px solid #ddd',
                            backgroundColor: '#fff',
                            cursor: 'pointer'
                        }}
                    >
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#333" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="11" cy="11" r="8"></circle>
                            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                        </svg>
                    </button>

                    <button
                        type="button"
                        className="user-button d-flex align-items-center justify-content-center p-0"
                        onClick={handleUserClick}
                        title={currentUser ? `Tài khoản: ${currentUser.name}` : 'Đăng nhập / Đăng ký'}
                        style={{
                            width: '36px',
                            height: '36px',
                            borderRadius: '50%',
                            border: '1px solid #ddd',
                            backgroundColor: currentUser ? '#9c4dcc' : '#f8f9fa',
                            overflow: 'hidden',
                            cursor: 'pointer'
                        }}
                    >
                        {currentUser ? (
                            currentUser.avatar ? (
                                <img
                                    src={currentUser.avatar}
                                    alt={currentUser.name}
                                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                />
                            ) : (
                                <span style={{ color: '#fff', fontWeight: 'bold', fontSize: '15px' }}>
                                    {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : 'U'}
                                </span>
                            )
                        ) : (
                            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#6c757d" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                                <circle cx="12" cy="7" r="4"></circle>
                            </svg>
                        )}
                    </button>
                </div>
            </div>

            <nav className="navbar">
                <ul className="nav-menu-list">
                    {parentCategories.map((parent: any) => {
                        const childCategories = categories.filter((child: any) => child.parent_id === parent.id);

                        return (
                            <li key={parent.id} className="nav-item">
                                <a className="nav-link" onClick={(e) => handleSetCurrent(e, parent)}>
                                    {parent.categoryName}
                                </a>
                                {childCategories.length > 0 && (
                                    <ul className="dropdown-menu">
                                        {childCategories.map((child: any) => (
                                            <li key={child.id} className="nav-item">
                                                <a className="nav-link" onClick={(e) => handleSetCurrent(e, child)}>
                                                    {child.categoryName}
                                                </a>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </li>
                        );
                    })}
                </ul>
            </nav>
        </header>
    );
}