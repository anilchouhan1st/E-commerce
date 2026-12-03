import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useContexts';
import { CheckIcon, EyeIcon, EyeOffIcon } from '../components/ui/Icons';

const PASSWORD_RULES = [
  { label: 'At least 8 characters', test: (v) => v.length >= 8 },
  { label: 'One uppercase letter', test: (v) => /[A-Z]/.test(v) },
  { label: 'One lowercase letter', test: (v) => /[a-z]/.test(v) },
  { label: 'One number', test: (v) => /\d/.test(v) },
  { label: 'One special character (@$!%*?&#)', test: (v) => /[@$!%*?&#]/.test(v) },
];

export default function RegisterPage() {
  const { register } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (name.trim().length < 2) {
      setError('Name must be at least 2 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (PASSWORD_RULES.some((r) => !r.test(password))) {
      setError('Please meet all password strength requirements.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await register({
        name,
        email,
        password,
        Confirm_password: confirmPassword,
      });
      setSuccessMsg(res.message || 'Verification email sent! Please verify your inbox before logging in.');
      setName('');
      setEmail('');
      setPassword('');
      setConfirmPassword('');
    } catch (err) {
      setError(err.message || 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <span className="em-eyebrow">Join EasyMart</span>
      <h1 style={{ fontSize: '36px', margin: '10px 0 8px' }}>Create Account</h1>
      <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '22px' }}>
        We send a verification email before activating your account.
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
            marginBottom: '16px',
          }}
        >
          {error}
        </div>
      )}

      {successMsg && (
        <div
          role="status"
          style={{
            padding: '14px 16px',
            borderRadius: 'var(--radius-md)',
            background: 'var(--success-bg)',
            color: 'var(--success)',
            fontSize: '13.5px',
            marginBottom: '18px',
          }}
        >
          <div style={{ fontWeight: 600, marginBottom: '4px' }}>Verification Sent</div>
          <div>{successMsg}</div>
          <Link to="/login" style={{ display: 'inline-block', marginTop: '8px', textDecoration: 'underline', fontWeight: 500 }}>
            Proceed to Sign In →
          </Link>
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div className="em-field">
          <label htmlFor="reg-name" className="em-label">
            Full Name
          </label>
          <input
            id="reg-name"
            type="text"
            required
            className="em-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
          />
        </div>

        <div className="em-field">
          <label htmlFor="reg-email" className="em-label">
            Email Address
          </label>
          <input
            id="reg-email"
            type="email"
            required
            className="em-input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
        </div>

        <div className="em-field">
          <label htmlFor="reg-password" className="em-label">
            Password
          </label>
          <div style={{ position: 'relative' }}>
            <input
              id="reg-password"
              type={showPassword ? 'text' : 'password'}
              required
              className="em-input"
              style={{ paddingRight: '42px' }}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a strong password"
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
              }}
            >
              {showPassword ? <EyeOffIcon size={17} /> : <EyeIcon size={17} />}
            </button>
          </div>
        </div>

        <div
          style={{
            padding: '10px 12px',
            borderRadius: 'var(--radius-md)',
            background: 'var(--bg-surface-elevated)',
            border: '1px solid var(--border-subtle)',
            display: 'flex',
            flexDirection: 'column',
            gap: '4px',
          }}
        >
          {PASSWORD_RULES.map((rule) => {
            const met = rule.test(password);
            return (
              <div
                key={rule.label}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '12px',
                  color: met ? 'var(--success)' : 'var(--text-muted)',
                }}
              >
                <CheckIcon size={12} />
                <span>{rule.label}</span>
              </div>
            );
          })}
        </div>

        <div className="em-field">
          <label htmlFor="reg-confirm" className="em-label">
            Confirm Password
          </label>
          <input
            id="reg-confirm"
            type={showPassword ? 'text' : 'password'}
            required
            className="em-input"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Repeat your password"
          />
        </div>

        <button
          type="submit"
          className="em-btn em-btn-primary"
          disabled={submitting}
          style={{ width: '100%', marginTop: '6px' }}
        >
          {submitting ? 'Creating Account...' : 'Create Account'}
        </button>
      </form>

      <p style={{ marginTop: '20px', textAlign: 'center', fontSize: '13.5px', color: 'var(--text-secondary)' }}>
        Already have an account?{' '}
        <Link to="/login" style={{ color: 'var(--accent)', fontWeight: 500, textDecoration: 'underline' }}>
          Sign In
        </Link>
      </p>
    </div>
  );
}
