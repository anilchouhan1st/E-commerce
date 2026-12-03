import { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useCatalog } from '../hooks/useContexts';
import { getCategoryId, getCategoryName } from '../utils/formatters';
import Breadcrumbs from '../components/ui/Breadcrumbs';
import ProductCard from '../components/store/ProductCard';
import Pagination from '../components/ui/Pagination';
import { EmptyState, ErrorState, ProductCardSkeleton } from '../components/ui/States';
import { CloseIcon, SearchIcon, SlidersIcon } from '../components/ui/Icons';
import './ShopPage.css';

const PAGE_SIZE = 9;

export default function ShopPage({ lockedCategory = null, pageTitle = 'All Products', pageDescription = '' }) {
  const { products, categories, loading, error, refreshCatalog } = useCatalog();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState(
    lockedCategory?._id || searchParams.get('category') || ''
  );
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [inStockOnly, setInStockOnly] = useState(searchParams.get('inStock') === 'true');
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'featured');
  const [page, setPage] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const effectiveCategory = lockedCategory ? lockedCategory._id : selectedCategory;

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const min = minPrice !== '' ? Number(minPrice) : null;
    const max = maxPrice !== '' ? Number(maxPrice) : null;

    let list = products.filter((p) => {
      if (effectiveCategory && getCategoryId(p) !== effectiveCategory) return false;
      if (inStockOnly && Number(p.stock) <= 0) return false;
      if (min !== null && Number.isFinite(min) && Number(p.price) < min) return false;
      if (max !== null && Number.isFinite(max) && Number(p.price) > max) return false;

      if (q) {
        const hay = `${p.name || ''} ${p.brand || ''} ${p.description || ''} ${getCategoryName(p)}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });

    if (sortBy === 'price-asc') {
      list = [...list].sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sortBy === 'price-desc') {
      list = [...list].sort((a, b) => Number(b.price) - Number(a.price));
    } else if (sortBy === 'newest') {
      list = [...list].sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
    }

    return list;
  }, [products, effectiveCategory, inStockOnly, minPrice, maxPrice, query, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedProducts = filteredProducts.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const hasActiveFilters = Boolean(
    query.trim() || (!lockedCategory && selectedCategory) || minPrice || maxPrice || inStockOnly
  );

  const clearAllFilters = () => {
    setQuery('');
    if (!lockedCategory) setSelectedCategory('');
    setMinPrice('');
    setMaxPrice('');
    setInStockOnly(false);
    setSortBy('featured');
    setPage(1);
    setSearchParams({});
  };

  return (
    <section className="em-section" style={{ paddingTop: '44px' }}>
      <div className="em-container">
        <Breadcrumbs
          items={[
            { label: 'Home', to: '/' },
            lockedCategory ? { label: 'Shop', to: '/shop' } : { label: 'Shop' },
            ...(lockedCategory ? [{ label: lockedCategory.name }] : []),
          ]}
        />

        <div style={{ marginBottom: '36px' }}>
          <span className="em-eyebrow">{lockedCategory ? 'Category Collection' : 'Catalog'}</span>
          <h1 style={{ fontSize: 'clamp(34px, 4vw, 52px)', marginTop: '10px', lineHeight: 1.06 }}>
            {pageTitle}
          </h1>
          {pageDescription && (
            <p style={{ marginTop: '10px', color: 'var(--text-secondary)', maxWidth: '600px' }}>
              {pageDescription}
            </p>
          )}
        </div>

        <div className="em-shop-layout">
          <aside className={`em-filter-sidebar ${mobileFiltersOpen ? 'mobile-open' : ''}`}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontFamily: 'var(--font-serif)', fontSize: '20px' }}>Filters</span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  style={{ background: 'none', border: 'none', fontSize: '12px', color: 'var(--accent)', textDecoration: 'underline' }}
                >
                  Clear all
                </button>
              )}
            </div>

            <div className="em-field">
              <label htmlFor="shop-search" className="em-filter-title">
                Search
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  id="shop-search"
                  type="search"
                  className="em-input"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Keyword or brand..."
                />
              </div>
            </div>

            {!lockedCategory && (
              <div>
                <div className="em-filter-title">Category</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', cursor: 'pointer' }}>
                    <input
                      type="radio"
                      name="category"
                      checked={selectedCategory === ''}
                      onChange={() => {
                        setSelectedCategory('');
                        setPage(1);
                      }}
                    />
                    <span>All Categories</span>
                  </label>
                  {categories.map((cat) => (
                    <label
                      key={cat._id}
                      style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', cursor: 'pointer' }}
                    >
                      <input
                        type="radio"
                        name="category"
                        checked={selectedCategory === cat._id}
                        onChange={() => {
                          setSelectedCategory(cat._id);
                          setPage(1);
                        }}
                      />
                      <span>{cat.name}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            <div>
              <div className="em-filter-title">Price Range (INR)</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <input
                  type="number"
                  min="0"
                  className="em-input"
                  placeholder="Min ₹"
                  value={minPrice}
                  onChange={(e) => {
                    setMinPrice(e.target.value);
                    setPage(1);
                  }}
                />
                <input
                  type="number"
                  min="0"
                  className="em-input"
                  placeholder="Max ₹"
                  value={maxPrice}
                  onChange={(e) => {
                    setMaxPrice(e.target.value);
                    setPage(1);
                  }}
                />
              </div>
            </div>

            <div>
              <div className="em-filter-title">Availability</div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => {
                    setInStockOnly(e.target.checked);
                    setPage(1);
                  }}
                />
                <span>In stock only</span>
              </label>
            </div>
          </aside>

          <div>
            <div className="em-shop-toolbar">
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="em-btn em-btn-outline em-btn-sm em-mobile-filter-btn"
                  onClick={() => setMobileFiltersOpen((prev) => !prev)}
                >
                  <SlidersIcon size={14} />
                  <span>{mobileFiltersOpen ? 'Hide filters' : 'Filters'}</span>
                </button>
                <span className="tabular" style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                  Showing {filteredProducts.length} {filteredProducts.length === 1 ? 'product' : 'products'}
                </span>
                {query.trim() && (
                  <span className="em-pill em-pill-neutral">
                    <SearchIcon size={12} />
                    <span>&ldquo;{query.trim()}&rdquo;</span>
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      aria-label="Clear search term"
                      style={{ background: 'none', border: 'none', padding: 0, display: 'inline-flex' }}
                    >
                      <CloseIcon size={12} />
                    </button>
                  </span>
                )}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <label htmlFor="sort-select" style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                  Sort:
                </label>
                <select
                  id="sort-select"
                  className="em-select"
                  style={{ width: 'auto', padding: '7px 12px' }}
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value);
                    setPage(1);
                  }}
                >
                  <option value="featured">Featured</option>
                  <option value="newest">Newest Arrivals</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>
            </div>

            {error ? (
              <ErrorState message={error} onRetry={refreshCatalog} />
            ) : loading ? (
              <div className="em-product-grid-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <ProductCardSkeleton key={i} />
                ))}
              </div>
            ) : paginatedProducts.length === 0 ? (
              <EmptyState
                title="No matching products"
                message="Try adjusting your search keywords, price ceiling, or category selection."
                actionLabel="Reset filters"
                onAction={clearAllFilters}
              />
            ) : (
              <>
                <div className="em-product-grid-3">
                  {paginatedProducts.map((product) => (
                    <ProductCard key={product._id} product={product} />
                  ))}
                </div>
                <Pagination page={safePage} totalPages={totalPages} onPageChange={setPage} />
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
