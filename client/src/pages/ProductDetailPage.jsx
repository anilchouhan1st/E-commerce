import { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import * as productService from '../services/productService';
import { useCart, useCatalog, useToast } from '../hooks/useContexts';
import { useRecentlyViewed } from '../hooks/useRecentlyViewed';
import { getCategoryId, getCategoryName, slugify } from '../utils/formatters';
import Breadcrumbs from '../components/ui/Breadcrumbs';
import ProductImage from '../components/ui/ProductImage';
import PriceDisplay from '../components/ui/PriceDisplay';
import ProductCard from '../components/store/ProductCard';
import { ErrorState, ProductCardSkeleton } from '../components/ui/States';
import { CheckIcon, HeartIcon, MinusIcon, PlusIcon, TruckIcon } from '../components/ui/Icons';
import './ProductDetailPage.css';

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { products } = useCatalog();
  const { addItem } = useCart();
  const { showToast } = useToast();
  const { recentIds, trackProductView } = useRecentlyViewed();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    productService
      .getProductById(id)
      .then((data) => {
        if (!active) return;
        setProduct(data);
        setError(null);
        setQuantity(1);
        trackProductView(id);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Product not found');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, trackProductView]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    const catId = getCategoryId(product);
    return products
      .filter(
        (p) =>
          p._id !== product._id &&
          ((catId && getCategoryId(p) === catId) || (product.brand && p.brand === product.brand))
      )
      .slice(0, 3);
  }, [products, product]);

  const recentProducts = useMemo(() => {
    return recentIds
      .filter((rid) => rid !== id)
      .map((rid) => products.find((p) => p._id === rid))
      .filter(Boolean)
      .slice(0, 3);
  }, [recentIds, products, id]);

  if (loading) {
    return (
      <section className="em-section" style={{ paddingTop: '44px' }}>
        <div className="em-container em-pdp-grid">
          <div className="em-skeleton" style={{ height: '500px', borderRadius: '20px' }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <ProductCardSkeleton />
          </div>
        </div>
      </section>
    );
  }

  if (error || !product) {
    return (
      <section className="em-section">
        <div className="em-container">
          <ErrorState
            title="Product unavailable"
            message={error || 'This item may no longer exist.'}
            onRetry={() => navigate('/shop')}
          />
        </div>
      </section>
    );
  }

  const categoryName = getCategoryName(product);
  const maxStock = Number(product.stock || 0);
  const isAvailable = product.is_active !== false && maxStock > 0;

  const handleAddToCart = async (goCheckout = false) => {
    if (!isAvailable || submitting) return;
    setSubmitting(true);
    const res = await addItem(product._id, quantity, !goCheckout);
    setSubmitting(false);

    if (res?.requiresAuth) {
      navigate('/login', { state: { from: `/product/${product._id}` } });
      return;
    }

    if (res?.success && goCheckout) {
      navigate('/checkout');
    }
  };

  return (
    <section className="em-section" style={{ paddingTop: '40px' }}>
      <div className="em-container">
        <Breadcrumbs
          items={[
            { label: 'Home', to: '/' },
            { label: 'Shop', to: '/shop' },
            ...(product.category_id?.name
              ? [{ label: product.category_id.name, to: `/category/${slugify(product.category_id.name)}` }]
              : []),
            { label: product.name },
          ]}
        />

        <div className="em-pdp-grid">
          <div className="em-pdp-media">
            <ProductImage
              src={product.image}
              alt={product.name}
              brand={product.brand}
              category={categoryName}
            />
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
              <span className="em-eyebrow">{categoryName}</span>
              {isAvailable ? (
                <span className={`em-pill ${maxStock <= 5 ? 'em-pill-warning' : 'em-pill-success'}`}>
                  {maxStock <= 5 ? `Low stock · ${maxStock} left` : `In stock (${maxStock})`}
                </span>
              ) : (
                <span className="em-pill em-pill-error">Out of stock</span>
              )}
            </div>

            <h1 style={{ fontSize: 'clamp(32px, 3.6vw, 46px)', lineHeight: 1.08, marginBottom: '16px' }}>
              {product.name}
            </h1>

            <div style={{ marginBottom: '22px' }}>
              <PriceDisplay amount={product.price} size="xl" />
            </div>

            <p style={{ color: 'var(--text-secondary)', fontSize: '15.5px', lineHeight: 1.7, marginBottom: '28px' }}>
              {product.description}
            </p>

            {/* Quantity & Actions */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center', marginBottom: '16px' }}>
              <div className="em-stepper" style={{ height: '44px', padding: '0 8px' }}>
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  disabled={!isAvailable || quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                >
                  <MinusIcon size={14} />
                </button>
                <span className="tabular" style={{ minWidth: '28px', textAlign: 'center', fontWeight: 500 }}>
                  {quantity}
                </span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  disabled={!isAvailable || quantity >= maxStock}
                  onClick={() => setQuantity((q) => Math.min(maxStock, q + 1))}
                >
                  <PlusIcon size={14} />
                </button>
              </div>

              <button
                type="button"
                className="em-btn em-btn-primary"
                style={{ flex: '1 1 180px' }}
                disabled={!isAvailable || submitting}
                onClick={() => handleAddToCart(false)}
              >
                {!isAvailable ? 'Out of stock' : submitting ? 'Adding...' : 'Add to bag'}
              </button>

              <button
                type="button"
                className="em-btn em-btn-outline"
                disabled={!isAvailable || submitting}
                onClick={() => handleAddToCart(true)}
              >
                Buy now
              </button>

              <button
                type="button"
                className="em-icon-btn"
                style={{ width: '44px', height: '44px' }}
                aria-label="Wishlist"
                onClick={() =>
                  showToast('Wishlist API is not yet available on the backend.', 'info', 'Wishlist unavailable')
                }
              >
                <HeartIcon size={17} />
              </button>
            </div>

            {/* Delivery info */}
            <div
              style={{
                marginTop: '24px',
                padding: '18px 20px',
                borderRadius: 'var(--radius-lg)',
                background: 'var(--bg-surface-elevated)',
                border: '1px solid var(--border-subtle)',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
                fontSize: '13.5px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <TruckIcon size={16} />
                <span>Complimentary shipping on orders over ₹999</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <CheckIcon size={16} />
                <span>Cash on Delivery (COD) supported at checkout</span>
              </div>
            </div>

            {/* Specifications */}
            <div className="em-pdp-specs">
              <div className="em-pdp-spec-row">
                <span style={{ color: 'var(--text-secondary)' }}>Brand</span>
                <span style={{ fontWeight: 500 }}>{product.brand || 'EasyMart Selected'}</span>
              </div>
              <div className="em-pdp-spec-row">
                <span style={{ color: 'var(--text-secondary)' }}>Category</span>
                {product.category_id?.name ? (
                  <Link
                    to={`/category/${slugify(product.category_id.name)}`}
                    style={{ fontWeight: 500, textDecoration: 'underline' }}
                  >
                    {product.category_id.name}
                  </Link>
                ) : (
                  <span style={{ fontWeight: 500 }}>General</span>
                )}
              </div>
              <div className="em-pdp-spec-row">
                <span style={{ color: 'var(--text-secondary)' }}>Available Units</span>
                <span className="tabular" style={{ fontWeight: 500 }}>{maxStock}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div style={{ marginTop: '88px' }}>
            <div className="em-section-header">
              <div>
                <span className="em-eyebrow">You may also like</span>
                <h2 className="em-section-h2">Related Products</h2>
              </div>
            </div>
            <div className="em-product-grid-3">
              {relatedProducts.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          </div>
        )}

        {/* Recently Viewed */}
        {recentProducts.length > 0 && (
          <div style={{ marginTop: '72px' }}>
            <div className="em-section-header">
              <div>
                <span className="em-eyebrow">History</span>
                <h2 className="em-section-h2">Recently Viewed</h2>
              </div>
            </div>
            <div className="em-product-grid-3">
              {recentProducts.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
