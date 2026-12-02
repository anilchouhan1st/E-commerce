import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useContexts';

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="em-container em-section" style={{ textAlign: 'center' }}>
        <p style={{ color: 'var(--text-secondary)' }}>Verifying your session...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }

  return children;
}
