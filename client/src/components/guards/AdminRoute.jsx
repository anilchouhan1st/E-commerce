import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useContexts';
import { ShieldIcon } from '../ui/Icons';

export default function AdminRoute({ children }) {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'var(--bg-page)',
          color: 'var(--text-secondary)',
        }}
      >
        Verifying administrator permissions...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }

  if (!isAdmin) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px',
          background: 'var(--bg-ground)',
        }}
      >
        <div
          style={{
            maxWidth: '460px',
            width: '100%',
            padding: '36px 28px',
            textAlign: 'center',
            background: 'var(--bg-surface)',
            borderRadius: 'var(--radius-xl)',
            border: '1px solid var(--border-medium)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '999px',
              background: 'var(--error-bg)',
              color: 'var(--error)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '14px',
            }}
          >
            <ShieldIcon size={22} />
          </div>
          <h1 style={{ fontSize: '30px', marginBottom: '10px' }}>Access Restricted</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '24px' }}>
            Your account does not have administrator privileges required to access the EasyMart Admin Console.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '12px' }}>
            <Link to="/" className="em-btn em-btn-primary em-btn-sm">
              Return Home
            </Link>
            <Link to="/account" className="em-btn em-btn-outline em-btn-sm">
              My Account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return children;
}
