import { Link, Outlet } from 'react-router-dom';
import ThemeToggle from '../ui/ThemeToggle';

export default function AuthLayout() {
  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'var(--bg-ground)',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <header
        style={{
          padding: '20px var(--section-px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          maxWidth: 'var(--container-max)',
          width: '100%',
          margin: '0 auto',
        }}
      >
        <Link
          to="/"
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: '26px',
            fontWeight: 500,
            letterSpacing: '-0.02em',
            color: 'var(--text-primary)',
          }}
        >
          easymart
        </Link>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <ThemeToggle />
          <Link to="/shop" className="em-btn em-btn-outline em-btn-sm">
            Back to store
          </Link>
        </div>
      </header>

      <main
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px 18px 64px',
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: '460px',
            background: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-xl)',
            padding: '36px 32px',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <Outlet />
        </div>
      </main>
    </div>
  );
}
