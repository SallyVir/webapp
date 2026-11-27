import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { articleService } from '../../services/articleService';
import { useAppSelector } from '../../store/hooks';
import type { Article } from '../../types/article';
import type { Category } from '../../types/category';
import SearchBar from './components/SearchBar';
import SearchFilterSidebar from './components/SearchFilterSidebar';

const PAGE_SIZE = 10;

const PLACEHOLDER_IMG =
    'data:image/svg+xml;utf8,' +
    encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="150">' +
        '<rect width="100%" height="100%" fill="#e9ecef"/>' +
        '<text x="50%" y="50%" fill="#6c757d" font-family="Arial" font-size="16" ' +
        'text-anchor="middle" dominant-baseline="middle">Tiền Phong</text></svg>'
    );

function stripHtml(html?: string): string {
    if (!html) return '';
    const doc = new DOMParser().parseFromString(html, 'text/html');
    return (doc.body.textContent ?? '').replace(/\s+/g, ' ').trim();
}

export default function SearchPage() {
    const [searchParams, setSearchParams] = useSearchParams();
    const queryParam = (searchParams.get('q') || '').trim();

    const categories = useAppSelector((state: any) => state.category.categories) as Category[];

    const [keyword, setKeyword] = useState(queryParam);
    const [selectedCategory, setSelectedCategory] = useState('');
    const [selectedTime, setSelectedTime] = useState('all');
    const [results, setResults] = useState<Article[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(false);
    const [page, setPage] = useState(1);

    // Chỉ gọi API khi từ khóa thay đổi
    useEffect(() => {
        setKeyword(queryParam);
        setPage(1);
        document.title = queryParam ? `Tìm kiếm: ${queryParam}` : 'Tìm kiếm';

        if (!queryParam) {
            setResults([]);
            setError(false);
            setLoading(false);
            return;
        }

        let cancelled = false;
        setLoading(true);
        setError(false);

        articleService
            .searchArticles(queryParam)
            .then((data) => {
                if (!cancelled) setResults(Array.isArray(data) ? data : []);
            })
            .catch(() => {
                if (!cancelled) {
                    setResults([]);
                    setError(true);
                }
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [queryParam]);

    // Lọc ở client: chuyên mục (gồm cả chuyên mục con) + thời gian
    const filtered = useMemo(() => {
        const allowedIds = new Set<number>();
        if (selectedCategory) {
            const rootId = Number(selectedCategory);
            allowedIds.add(rootId);
            categories.forEach((c) => {
                if (c.parent_id === rootId) allowedIds.add(c.id);
            });
        }

        const maxDays =
            selectedTime === 'today' ? 1 : selectedTime === 'week' ? 7 : selectedTime === 'month' ? 30 : null;
        const now = Date.now();

        return results.filter((item) => {
            const matchCat = !selectedCategory || allowedIds.has(Number(item.category_id));

            let matchTime = true;
            if (maxDays !== null) {
                const time = item.pubDate ? new Date(item.pubDate).getTime() : NaN;
                matchTime = !Number.isNaN(time) && (now - time) / (1000 * 3600 * 24) <= maxDays;
            }

            return matchCat && matchTime;
        });
    }, [results, selectedCategory, selectedTime, categories]);

    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const currentPage = Math.min(page, totalPages);
    const pageItems = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

    const handleSelectCategory = (id: string) => {
        setSelectedCategory(id);
        setPage(1);
    };

    const handleSelectTime = (id: string) => {
        setSelectedTime(id);
        setPage(1);
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        const kw = keyword.trim();
        setSearchParams(kw ? { q: kw } : {});
    };

    const goToPage = (p: number) => {
        setPage(p);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <div className="container my-4">
            <div className="bg-white border p-4">
                <h4 className="text-uppercase fw-normal text-dark mb-4" style={{ letterSpacing: '0.5px' }}>
                    TÌM KIẾM
                </h4>

                <div className="row g-4">
                    <div className="col-12 col-lg-9">
                        <SearchBar
                            keyword={keyword}
                            onChangeKeyword={setKeyword}
                            onSubmit={handleSubmit}
                            onQuickSearch={(kw) => setSearchParams({ q: kw })}
                        />

                        {!loading && !error && queryParam && (
                            <div className="border-bottom pb-2 mb-3 text-muted" style={{ fontSize: '14px' }}>
                                Có <strong className="text-dark">{filtered.length}</strong> kết quả phù hợp với từ
                                khóa <strong className="text-danger">"{queryParam}"</strong>
                            </div>
                        )}

                        {loading ? (
                            <div className="text-center py-5 text-muted">Đang tải kết quả tìm kiếm...</div>
                        ) : error ? (
                            <div className="text-center py-5 text-danger">
                                Có lỗi khi tìm kiếm. Vui lòng thử lại sau.
                            </div>
                        ) : !queryParam ? (
                            <div className="text-center py-5 text-muted">
                                Vui lòng nhập từ khóa để tìm kiếm bài viết.
                            </div>
                        ) : filtered.length === 0 ? (
                            <div className="text-center py-5 text-muted">
                                Không tìm thấy bài viết nào phù hợp.
                            </div>
                        ) : (
                            <>
                                <div>
                                    {pageItems.map((article) => {
                                        const detailUrl = `/articles/${article.id}`;
                                        const imageUrl = article.thumb || article.image || PLACEHOLDER_IMG;
                                        const desc = stripHtml(article.description);
                                        const category = categories.find((c) => c.id === article.category_id);

                                        return (
                                            <div
                                                key={article.id}
                                                className="row g-3 py-3 border-bottom align-items-start"
                                            >
                                                <div className="col-12 col-sm-4">
                                                    <Link to={detailUrl}>
                                                        <img
                                                            src={imageUrl}
                                                            alt={article.title}
                                                            loading="lazy"
                                                            className="img-fluid rounded-1 w-100"
                                                            style={{ height: '135px', objectFit: 'cover' }}
                                                            onError={(e) => {
                                                                const img = e.currentTarget;
                                                                if (img.src !== PLACEHOLDER_IMG) {
                                                                    img.src = PLACEHOLDER_IMG;
                                                                }
                                                            }}
                                                        />
                                                    </Link>
                                                </div>
                                                <div className="col-12 col-sm-8">
                                                    {category && (
                                                        <div
                                                            className="text-danger text-uppercase fw-bold mb-1"
                                                            style={{ fontSize: '12px' }}
                                                        >
                                                            {category.categoryName}
                                                        </div>
                                                    )}
                                                    <h5 className="fw-bold mb-2">
                                                        <Link
                                                            to={detailUrl}
                                                            className="text-decoration-none text-dark"
                                                            style={{ lineHeight: '1.4' }}
                                                        >
                                                            {article.title}
                                                        </Link>
                                                    </h5>
                                                    {desc && (
                                                        <p className="text-muted mb-1" style={{ fontSize: '14px' }}>
                                                            {desc}
                                                        </p>
                                                    )}
                                                    {article.pubDate && (
                                                        <small className="text-secondary" style={{ fontSize: '12px' }}>
                                                            {new Date(article.pubDate).toLocaleString('vi-VN')}
                                                        </small>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>

                                {totalPages > 1 && (
                                    <nav className="d-flex justify-content-center gap-1 mt-4" aria-label="Phân trang">
                                        <button
                                            type="button"
                                            className="btn btn-sm btn-outline-secondary"
                                            disabled={currentPage === 1}
                                            onClick={() => goToPage(currentPage - 1)}
                                        >
                                            Trước
                                        </button>

                                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                                            <button
                                                key={p}
                                                type="button"
                                                className={`btn btn-sm ${
                                                    p === currentPage ? 'btn-danger' : 'btn-outline-secondary'
                                                }`}
                                                aria-current={p === currentPage ? 'page' : undefined}
                                                onClick={() => goToPage(p)}
                                            >
                                                {p}
                                            </button>
                                        ))}

                                        <button
                                            type="button"
                                            className="btn btn-sm btn-outline-secondary"
                                            disabled={currentPage === totalPages}
                                            onClick={() => goToPage(currentPage + 1)}
                                        >
                                            Sau
                                        </button>
                                    </nav>
                                )}
                            </>
                        )}
                    </div>

                    <div className="col-12 col-lg-3">
                        <SearchFilterSidebar
                            categories={categories}
                            selectedCategory={selectedCategory}
                            onSelectCategory={handleSelectCategory}
                            selectedTime={selectedTime}
                            onSelectTime={handleSelectTime}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}