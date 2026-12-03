import { Link } from 'react-router-dom';
import { AlertIcon } from '../../components/ui/Icons';

export default function AdminCouponsPage() {
  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <span className="em-eyebrow">Promotions</span>
        <h1 style={{ fontSize: '36px', marginTop: '8px' }}>Coupons &amp; Discounts</h1>
      </div>

      <div
        style={{
          padding: '44px 28px',
          borderRadius: 'var(--radius-xl)',
          border: '1px solid var(--border-medium)',
          background: 'var(--bg-surface)',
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
          Backend Coupon System Not Implemented
        </h2>
        <p style={{ maxWidth: '540px', margin: '0 auto 22px', color: 'var(--text-secondary)', fontSize: '14px' }}>
          No Coupon model, promotional code validation, or discount routes exist in the backend
          application (documented in <code>FRONTEND_API_GAPS.md</code>). Promotional discounts are
          omitted from checkout totals until backend support is implemented.
        </p>
        <Link to="/admin/products" className="em-btn em-btn-outline em-btn-sm">
          Manage Catalog Pricing
        </Link>
      </div>
    </div>
  );
}
