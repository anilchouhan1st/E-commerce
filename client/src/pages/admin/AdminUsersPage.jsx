import { Link } from 'react-router-dom';
import { AlertIcon } from '../../components/ui/Icons';

export default function AdminUsersPage() {
  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <span className="em-eyebrow">Accounts</span>
        <h1 style={{ fontSize: '36px', marginTop: '8px' }}>User Management</h1>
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
          Backend User Administration APIs Unavailable
        </h2>
        <p style={{ maxWidth: '540px', margin: '0 auto 22px', color: 'var(--text-secondary)', fontSize: '14px' }}>
          The Express backend does not currently expose admin endpoints for listing users, updating
          user roles, or blocking/unblocking accounts. This limitation is documented in{' '}
          <code>FRONTEND_API_GAPS.md</code> so no simulated user data or unverified role controls are
          shown.
        </p>
        <Link to="/admin/orders" className="em-btn em-btn-outline em-btn-sm">
          View Customer Orders Instead
        </Link>
      </div>
    </div>
  );
}
