import { Link } from 'react-router-dom';
import Breadcrumbs from '../components/ui/Breadcrumbs';
import { AlertIcon } from '../components/ui/Icons';

export default function WishlistPage() {
  return (
    <section className="em-section" style={{ paddingTop: '44px' }}>
      <div className="em-container" style={{ maxWidth: '820px' }}>
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Wishlist' }]} />

        <div style={{ marginBottom: '28px' }}>
          <span className="em-eyebrow">Saved Items</span>
          <h1 style={{ fontSize: 'clamp(34px, 4vw, 48px)', marginTop: '10px' }}>Wishlist</h1>
        </div>

        <div
          style={{
            padding: '40px 28px',
            borderRadius: 'var(--radius-xl)',
            border: '1px solid var(--border-medium)',
            background: 'var(--bg-surface-elevated)',
            textAlign: 'center',
          }}
        >
          <div
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '999px',
              background: 'var(--warning-bg)',
              color: 'var(--warning)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '14px',
            }}
          >
            <AlertIcon size={22} />
          </div>
          <h2 style={{ fontSize: '26px', marginBottom: '10px' }}>
            Wishlist Backend Integration Pending
          </h2>
          <p
            style={{
              maxWidth: '520px',
              margin: '0 auto 24px',
              color: 'var(--text-secondary)',
              fontSize: '14.5px',
            }}
          >
            The backend does not currently provide wishlist endpoints (<code>/wishlist</code>). In
            keeping with EasyMart&apos;s data integrity standards, saved server wishlists cannot be
            synced until the backend API is added (documented in <code>FRONTEND_API_GAPS.md</code>).
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <Link to="/shop" className="em-btn em-btn-primary">
              Browse Storefront
            </Link>
            <Link to="/cart" className="em-btn em-btn-outline">
              Open Shopping Bag
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
