import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth, useCart } from '../../hooks/useContexts';
import { formatINR, getCategoryName } from '../../utils/formatters';
import ProductImage from '../ui/ProductImage';
import PriceDisplay from '../ui/PriceDisplay';
import { CloseIcon, MinusIcon, PlusIcon, TrashIcon } from '../ui/Icons';
import './CartDrawer.css';

const FREE_SHIPPING_THRESHOLD = 999;

export default function CartDrawer() {
  const { isAuthenticated } = useAuth();
  const {
    cartItems,
    cartCount,
    subtotal,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
  } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isDrawerOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeDrawer();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isDrawerOpen, closeDrawer]);

  if (!isDrawerOpen) return null;

  const progress = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  return (
    <div className="em-drawer-backdrop" onClick={closeDrawer} role="dialog" aria-modal="true" aria-label="Shopping Bag">
      <aside className="em-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="em-drawer-head">
          <h2 style={{ fontSize: '24px' }}>Your bag ({cartCount})</h2>
          <button type="button" className="em-icon-btn" onClick={closeDrawer} aria-label="Close bag">
            <CloseIcon size={16} />
          </button>
        </div>

        <div className="em-drawer-ship">
          <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
            {remaining === 0
              ? 'You unlocked complimentary express delivery across India.'
              : `Add ${formatINR(remaining)} more for free express shipping.`}
          </p>
          <div className="em-ship-track">
            <div className="em-ship-fill" style={{ width: `${progress}%` }} />
          </div>
        </div>

        <div className="em-drawer-items">
          {!isAuthenticated ? (
            <div style={{ textAlign: 'center', padding: '48px 12px' }}>
              <h3 style={{ fontSize: '22px', marginBottom: '8px' }}>Sign in to view your bag</h3>
              <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '20px' }}>
                Your shopping bag syncs securely with your EasyMart account.
              </p>
              <button
                type="button"
                className="em-btn em-btn-primary"
                onClick={() => {
                  closeDrawer();
                  navigate('/login');
                }}
              >
                Sign in
              </button>
            </div>
          ) : cartItems.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px 12px' }}>
              <h3 style={{ fontSize: '22px', marginBottom: '8px' }}>Your bag is empty</h3>
              <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '20px' }}>
                Discover curated everyday essentials across tech, fashion, and home.
              </p>
              <Link to="/shop" onClick={closeDrawer} className="em-btn em-btn-primary">
                Explore shop
              </Link>
            </div>
          ) : (
            cartItems.map((item) => {
              const product = item.product || {};
              const maxStock = Number(product.stock || 99);
              return (
                <div key={item._id} className="em-drawer-item">
                  <Link to={`/product/${product._id}`} onClick={closeDrawer} className="em-drawer-thumb">
                    <ProductImage
                      src={product.image}
                      alt={product.name}
                      brand={product.brand}
                      category={getCategoryName(product)}
                    />
                  </Link>
                  <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                        <Link
                          to={`/product/${product._id}`}
                          onClick={closeDrawer}
                          style={{ fontFamily: 'var(--font-serif)', fontSize: '17px', fontWeight: 500 }}
                        >
                          {product.name || 'Product'}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeItem(item._id)}
                          aria-label={`Remove ${product.name}`}
                          style={{ background: 'none', border: 'none', color: 'var(--text-muted)', padding: '2px' }}
                        >
                          <TrashIcon size={15} />
                        </button>
                      </div>
                      <PriceDisplay amount={product.price} size="sm" />
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '10px' }}>
                      <div className="em-stepper">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          disabled={item.quantity <= 1}
                          onClick={() => updateQuantity(product._id, item.quantity - 1)}
                        >
                          <MinusIcon size={13} />
                        </button>
                        <span className="tabular" style={{ fontSize: '13px', minWidth: '18px', textAlign: 'center' }}>
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          disabled={item.quantity >= maxStock}
                          onClick={() => updateQuantity(product._id, item.quantity + 1)}
                        >
                          <PlusIcon size={13} />
                        </button>
                      </div>
                      <span className="tabular" style={{ fontSize: '14px', fontWeight: 500 }}>
                        {formatINR((product.price || 0) * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {isAuthenticated && cartItems.length > 0 && (
          <div className="em-drawer-foot">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Subtotal</span>
              <span className="tabular" style={{ fontSize: '18px', fontWeight: 600 }}>
                {formatINR(subtotal)}
              </span>
            </div>
            <button
              type="button"
              className="em-btn em-btn-primary"
              style={{ width: '100%' }}
              onClick={() => {
                closeDrawer();
                navigate('/checkout');
              }}
            >
              Proceed to Checkout
            </button>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
              <Link
                to="/cart"
                onClick={closeDrawer}
                style={{ fontSize: '13px', textDecoration: 'underline', color: 'var(--text-secondary)' }}
              >
                View full bag
              </Link>
              <button
                type="button"
                onClick={closeDrawer}
                style={{ background: 'none', border: 'none', fontSize: '13px', color: 'var(--text-secondary)' }}
              >
                Continue shopping
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
