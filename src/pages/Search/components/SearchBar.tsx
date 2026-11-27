import type { FormEvent } from 'react';
import Button from '../../../components/common/Button';

const HOT_KEYWORDS: string[] = [
    'Giá vàng',
    'Tuyển sinh',
    'Bóng đá',
    'Giao thông',
    'Chứng khoán',
    'Thời tiết'
];

interface SearchBarProps {
    keyword: string;
    onChangeKeyword: (value: string) => void;
    onSubmit: (e: FormEvent) => void;
    onQuickSearch: (keyword: string) => void;
}

export default function SearchBar({
                                      keyword,
                                      onChangeKeyword,
                                      onSubmit,
                                      onQuickSearch
                                  }: SearchBarProps) {
    return (
        <div className="mb-4">
            <form onSubmit={onSubmit} role="search" className="d-flex gap-2">
                <input
                    type="search"
                    className="form-control"
                    placeholder="Nhập từ khóa tìm kiếm..."
                    aria-label="Từ khóa tìm kiếm"
                    value={keyword}
                    onChange={(e) => onChangeKeyword(e.target.value)}
                    autoFocus
                />

                {keyword && (
                    <Button
                        variant="outline-secondary"
                        onClick={() => onChangeKeyword('')}
                        aria-label="Xóa từ khóa"
                    >
                        Xóa
                    </Button>
                )}

                <Button type="submit" variant="danger" className="text-nowrap">
                    Tìm kiếm
                </Button>
            </form>

            <div className="d-flex flex-wrap align-items-center gap-2 mt-3">
                <span className="text-muted" style={{ fontSize: '14px' }}>
                    Từ khóa nổi bật:
                </span>
                {HOT_KEYWORDS.map((kw) => (
                    <button
                        key={kw}
                        type="button"
                        className="btn btn-sm btn-light border"
                        style={{ fontSize: '13px' }}
                        onClick={() => onQuickSearch(kw)}
                    >
                        {kw}
                    </button>
                ))}
            </div>
        </div>
    );
}