import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <section className="em-section" style={{ textAlign: 'center' }}>
      <div className="em-container" style={{ maxWidth: '540px' }}>
        <span className="em-eyebrow">404</span>
        <h1 style={{ fontSize: '48px', margin: '12px 0' }}>Page Not Found</h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '26px' }}>
          The page you are looking for does not exist or may have moved.
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '12px' }}>
          <Link to="/" className="em-btn em-btn-primary">
            Go Home
          </Link>
          <Link to="/shop" className="em-btn em-btn-outline">
            Explore Shop
          </Link>
        </div>
      </div>
    </section>
  );
}
