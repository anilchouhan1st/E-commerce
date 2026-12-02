import { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCatalog } from '../../hooks/useContexts';
import { useDebounce } from '../../hooks/useDebounce';
import { getCategoryName, slugify } from '../../utils/formatters';
import ProductImage from '../ui/ProductImage';
import PriceDisplay from '../ui/PriceDisplay';
import { ArrowRightIcon, CloseIcon, SearchIcon } from '../ui/Icons';
import './SearchOverlay.css';

const RECENT_KEY = 'easymart-recent-searches';

function readRecentSearches() {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function SearchOverlay({ open, onClose }) {
  const { products, categories } = useCatalog();
  const navigate = useNavigate();
  const inputRef = useRef(null);

  const [query, setQuery] = useState('');
  const [recent, setRecent] = useState(readRecentSearches);
  const [activeIndex, setActiveIndex] = useState(-1);
  const debouncedQuery = useDebounce(query.trim(), 180);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  const matchingCategories = useMemo(() => {
    if (!debouncedQuery) return categories.slice(0, 6);
    const q = debouncedQuery.toLowerCase();
    return categories.filter((c) => c.name?.toLowerCase().includes(q));
  }, [categories, debouncedQuery]);

  const matchingProducts = useMemo(() => {
    if (!debouncedQuery) return [];
    const q = debouncedQuery.toLowerCase();
    return products
      .filter((p) => {
        const cat = getCategoryName(p).toLowerCase();
        return (
          p.name?.toLowerCase().includes(q) ||
          p.brand?.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q) ||
          cat.includes(q)
        );
      })
      .slice(0, 8);
  }, [products, debouncedQuery]);

  const saveRecent = (term) => {
    const clean = term.trim();
    if (!clean) return;
    const next = [clean, ...recent.filter((r) => r.toLowerCase() !== clean.toLowerCase())].slice(0, 5);
    setRecent(next);
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleSubmit = (e) => {
    e?.preventDefault();
    if (activeIndex >= 0 && matchingProducts[activeIndex]) {
      const target = matchingProducts[activeIndex];
      saveRecent(query || target.name);
      onClose();
      navigate(`/product/${target._id}`);
      return;
    }

    const q = query.trim();
    if (!q) return;
    saveRecent(q);
    onClose();
    navigate(`/shop?q=${encodeURIComponent(q)}`);
  };

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) =>
          matchingProducts.length === 0 ? -1 : (prev + 1) % matchingProducts.length
        );
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) =>
          matchingProducts.length === 0
            ? -1
            : (prev - 1 + matchingProducts.length) % matchingProducts.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, matchingProducts.length, onClose]);

  if (!open) return null;

  return (
    <div className="em-search-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Search EasyMart">
      <div className="em-search-panel" onClick={(e) => e.stopPropagation()}>
        <form onSubmit={handleSubmit} className="em-search-input-row">
          <SearchIcon size={19} />
          <input
            ref={inputRef}
            type="search"
            className="em-search-input"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(-1);
            }}
            placeholder="Search products, brands, or categories..."
            aria-label="Search products"
          />
          {query && (
            <button
              type="button"
              className="em-btn em-btn-outline em-btn-sm"
              onClick={() => {
                setQuery('');
                setActiveIndex(-1);
                inputRef.current?.focus();
              }}
            >
              Clear
            </button>
          )}
          <button type="button" className="em-icon-btn" onClick={onClose} aria-label="Close search">
            <CloseIcon size={16} />
          </button>
        </form>

        <div className="em-search-body">
          {!debouncedQuery && recent.length > 0 && (
            <div>
              <div className="em-search-section-label">
                <span>Recent Searches</span>
                <button
                  type="button"
                  onClick={() => {
                    setRecent([]);
                    localStorage.removeItem(RECENT_KEY);
                  }}
                  style={{ background: 'none', border: 'none', fontSize: '11px', color: 'var(--text-muted)' }}
                >
                  Clear history
                </button>
              </div>
              <div className="em-search-chips">
                {recent.map((term) => (
                  <button
                    key={term}
                    type="button"
                    className="em-search-chip"
                    onClick={() => {
                      setQuery(term);
                      onClose();
                      navigate(`/shop?q=${encodeURIComponent(term)}`);
                    }}
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          )}

          {matchingCategories.length > 0 && (
            <div>
              <div className="em-search-section-label">
                <span>{debouncedQuery ? 'Matching Categories' : 'Browse Categories'}</span>
              </div>
              <div className="em-search-chips">
                {matchingCategories.map((cat) => (
                  <button
                    key={cat._id}
                    type="button"
                    className="em-search-chip"
                    onClick={() => {
                      onClose();
                      navigate(`/category/${slugify(cat.name) || cat._id}`);
                    }}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {debouncedQuery && (
            <div>
              <div className="em-search-section-label">
                <span>Products</span>
                <span>{matchingProducts.length} match{matchingProducts.length === 1 ? '' : 'es'}</span>
              </div>

              {matchingProducts.length === 0 ? (
                <p style={{ color: 'var(--text-secondary)', fontSize: '14px', padding: '12px 0' }}>
                  No products found matching &ldquo;{debouncedQuery}&rdquo;. Try another keyword or browse the full catalog.
                </p>
              ) : (
                <div className="em-search-results">
                  {matchingProducts.map((product, idx) => (
                    <button
                      key={product._id}
                      type="button"
                      className={`em-search-item ${idx === activeIndex ? 'active' : ''}`}
                      onClick={() => {
                        saveRecent(query);
                        onClose();
                        navigate(`/product/${product._id}`);
                      }}
                    >
                      <div className="em-search-thumb">
                        <ProductImage
                          src={product.image}
                          alt={product.name}
                          brand={product.brand}
                          category={getCategoryName(product)}
                        />
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 500, fontSize: '14px', color: 'var(--text-primary)' }}>
                          {product.name}
                        </div>
                        <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                          {getCategoryName(product)} {product.brand ? `· ${product.brand}` : ''}
                        </div>
                      </div>
                      <PriceDisplay amount={product.price} size="sm" />
                    </button>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={handleSubmit}
                className="em-btn em-btn-outline em-btn-sm"
                style={{ marginTop: '14px', width: '100%' }}
              >
                <span>See all results for &ldquo;{debouncedQuery}&rdquo;</span>
                <ArrowRightIcon size={14} />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
