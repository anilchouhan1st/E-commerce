import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth, useToast } from '../hooks/useContexts';
import { EyeIcon, EyeOffIcon } from '../components/ui/Icons';

export default function LoginPage() {
  const { isAuthenticated, user, login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (isAuthenticated && user) {
    const dest = location.state?.from || (user.role === 'admin' ? '/admin' : '/account');
    return <Navigate to={dest} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const signedInUser = await login({ email, password, rememberMe });
      showToast(`Welcome back, ${signedInUser.name || signedInUser.email}!`, 'success');
      const fallback = signedInUser.role === 'admin' ? '/admin' : '/account';
      navigate(location.state?.from || fallback, { replace: true });
    } catch (err) {
      setError(err.message || 'Unable to sign in. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <span className="em-eyebrow">Welcome Back</span>
      <h1 style={{ fontSize: '36px', margin: '10px 0 8px' }}>Sign In</h1>
      <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '24px' }}>
        Access your EasyMart orders, saved addresses, and shopping bag.
      </p>

      {error && (
        <div
          role="alert"
          style={{
            padding: '12px 14px',
            borderRadius: 'var(--radius-md)',
            background: 'var(--error-bg)',
            color: 'var(--error)',
            fontSize: '13.5px',
            marginBottom: '18px',
          }}
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div className="em-field">
          <label htmlFor="login-email" className="em-label">
            Email Address
          </label>
          <input
            id="login-email"
            type="email"
            required
            autoComplete="email"
            className="em-input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
        </div>

        <div className="em-field">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <label htmlFor="login-password" className="em-label">
              Password
            </label>
            <Link to="/forgot-password" style={{ fontSize: '12px', color: 'var(--accent)' }}>
              Forgot password?
            </Link>
          </div>
          <div style={{ position: 'relative' }}>
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              required
              autoComplete="current-password"
              className="em-input"
              style={{ paddingRight: '42px' }}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              style={{
                position: 'absolute',
                right: '10px',
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'none',
                border: 'none',
                color: 'var(--text-secondary)',
                padding: '4px',
              }}
            >
              {showPassword ? <EyeOffIcon size={17} /> : <EyeIcon size={17} />}
            </button>
          </div>
        </div>

        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13.5px', cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
          />
          <span>Keep me signed in</span>
        </label>

        <button
          type="submit"
          className="em-btn em-btn-primary"
          disabled={submitting}
          style={{ width: '100%', marginTop: '6px' }}
        >
          {submitting ? 'Signing in...' : 'Sign In'}
        </button>
      </form>

      <p style={{ marginTop: '22px', textAlign: 'center', fontSize: '13.5px', color: 'var(--text-secondary)' }}>
        New to EasyMart?{' '}
        <Link to="/register" style={{ color: 'var(--accent)', fontWeight: 500, textDecoration: 'underline' }}>
          Create an account
        </Link>
      </p>
    </div>
  );
}
