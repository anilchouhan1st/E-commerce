import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth, useCart } from '../hooks/useContexts';
import { formatINR, getCategoryName } from '../utils/formatters';
import Breadcrumbs from '../components/ui/Breadcrumbs';
import ProductImage from '../components/ui/ProductImage';
import PriceDisplay from '../components/ui/PriceDisplay';
import ConfirmModal from '../components/ui/ConfirmModal';
import { EmptyState, ErrorState } from '../components/ui/States';
import { MinusIcon, PlusIcon, TrashIcon } from '../components/ui/Icons';

export default function CartPage() {
  const { isAuthenticated } = useAuth();
  const { cartItems, subtotal, loading, error, refreshCart, updateQuantity, removeItem, clearAll } =
    useCart();
  const navigate = useNavigate();
  const [confirmClear, setConfirmClear] = useState(false);

  return (
    <section className="em-section" style={{ paddingTop: '44px' }}>
      <div className="em-container">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Shopping Bag' }]} />

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '16px', marginBottom: '36px' }}>
          <div>
            <span className="em-eyebrow">Your Selection</span>
            <h1 style={{ fontSize: 'clamp(34px, 4vw, 48px)', marginTop: '10px' }}>Shopping Bag</h1>
          </div>
          {isAuthenticated && cartItems.length > 0 && (
            <button
              type="button"
              className="em-btn em-btn-outline em-btn-sm"
              onClick={() => setConfirmClear(true)}
            >
              Clear bag
            </button>
          )}
        </div>

        {!isAuthenticated ? (
          <EmptyState
            title="Sign in to view your shopping bag"
            message="Your cart is securely stored with your EasyMart account across sessions."
            actionLabel="Sign in to continue"
            actionTo="/login"
          />
        ) : error ? (
          <ErrorState message={error} onRetry={refreshCart} />
        ) : loading ? (
          <div className="em-skeleton" style={{ height: '260px' }} />
        ) : cartItems.length === 0 ? (
          <EmptyState
            title="Your shopping bag is empty"
            message="Browse our multi-category storefront to add everyday essentials."
            actionLabel="Explore products"
            actionTo="/shop"
          />
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
              gap: '36px',
              alignItems: 'start',
            }}
          >
            <div style={{ gridColumn: 'span 1', display: 'flex', flexDirection: 'column', gap: '18px' }}>
              {cartItems.map((item) => {
                const product = item.product || {};
                const maxStock = Number(product.stock || 99);
                return (
                  <div
                    key={item._id}
                    style={{
                      display: 'flex',
                      gap: '18px',
                      padding: '18px',
                      borderRadius: 'var(--radius-lg)',
                      border: '1px solid var(--border-subtle)',
                      background: 'var(--bg-surface)',
                    }}
                  >
                    <Link
                      to={`/product/${product._id}`}
                      style={{
                        width: '96px',
                        height: '116px',
                        borderRadius: '12px',
                        overflow: 'hidden',
                        flexShrink: 0,
                        background: 'var(--bg-media)',
                      }}
                    >
                      <ProductImage
                        src={product.image}
                        alt={product.name}
                        brand={product.brand}
                        category={getCategoryName(product)}
                      />
                    </Link>

                    <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
                          <Link
                            to={`/product/${product._id}`}
                            style={{ fontFamily: 'var(--font-serif)', fontSize: '21px', fontWeight: 500 }}
                          >
                            {product.name || 'Unavailable Product'}
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeItem(item._id)}
                            aria-label={`Remove ${product.name}`}
                            className="em-icon-btn"
                            style={{ width: '34px', height: '34px' }}
                          >
                            <TrashIcon size={15} />
                          </button>
                        </div>
                        <div style={{ marginTop: '4px' }}>
                          <PriceDisplay amount={product.price} size="sm" />
                        </div>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '14px', flexWrap: 'wrap', gap: '10px' }}>
                        <div className="em-stepper">
                          <button
                            type="button"
                            aria-label="Decrease quantity"
                            disabled={item.quantity <= 1}
                            onClick={() => updateQuantity(product._id, item.quantity - 1)}
                          >
                            <MinusIcon size={13} />
                          </button>
                          <span className="tabular" style={{ minWidth: '24px', textAlign: 'center', fontSize: '13px' }}>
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

                        <span className="tabular" style={{ fontWeight: 600, fontSize: '16px' }}>
                          {formatINR((product.price || 0) * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div
              style={{
                padding: '28px',
                borderRadius: 'var(--radius-xl)',
                border: '1px solid var(--border-subtle)',
                background: 'var(--bg-surface-elevated)',
                display: 'flex',
                flexDirection: 'column',
                gap: '16px',
              }}
            >
              <h2 style={{ fontSize: '26px' }}>Order Summary</h2>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: 'var(--text-secondary)' }}>
                <span>Subtotal</span>
                <span className="tabular" style={{ color: 'var(--text-primary)', fontWeight: 500 }}>
                  {formatINR(subtotal)}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: 'var(--text-secondary)' }}>
                <span>Delivery</span>
                <span>{subtotal >= 999 ? 'Free Express' : 'Calculated at fulfillment'}</span>
              </div>

              <div
                style={{
                  borderTop: '1px solid var(--border-subtle)',
                  paddingTop: '14px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'baseline',
                }}
              >
                <span style={{ fontWeight: 600 }}>Total</span>
                <span className="tabular" style={{ fontSize: '22px', fontWeight: 600 }}>
                  {formatINR(subtotal)}
                </span>
              </div>

              <button
                type="button"
                className="em-btn em-btn-primary"
                style={{ width: '100%' }}
                onClick={() => navigate('/checkout')}
              >
                Proceed to Checkout
              </button>

              <Link to="/shop" className="em-btn em-btn-outline" style={{ width: '100%' }}>
                Continue shopping
              </Link>
            </div>
          </div>
        )}
      </div>

      <ConfirmModal
        open={confirmClear}
        title="Clear shopping bag?"
        message="This will remove all items from your saved cart."
        confirmLabel="Clear bag"
        danger
        onCancel={() => setConfirmClear(false)}
        onConfirm={async () => {
          await clearAll();
          setConfirmClear(false);
        }}
      />
    </section>
  );
}
