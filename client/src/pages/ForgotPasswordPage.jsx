import { useState } from 'react';
import { Link } from 'react-router-dom';
import * as authService from '../services/authService';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setSubmitting(true);

    try {
      const res = await authService.forgotPassword({ email });
      setMessage(res.message);
    } catch (err) {
      setError(err.message || 'Unable to submit request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <span className="em-eyebrow">Recovery</span>
      <h1 style={{ fontSize: '34px', margin: '10px 0 8px' }}>Forgot Password</h1>
      <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '22px' }}>
        Enter your account email and we will send password reset instructions if an account matches.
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

      {message && (
        <div
          role="status"
          style={{
            padding: '12px 14px',
            borderRadius: 'var(--radius-md)',
            background: 'var(--success-bg)',
            color: 'var(--success)',
            fontSize: '13.5px',
            marginBottom: '16px',
          }}
        >
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div className="em-field">
          <label htmlFor="forgot-email" className="em-label">
            Email Address
          </label>
          <input
            id="forgot-email"
            type="email"
            required
            className="em-input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
        </div>

        <button type="submit" className="em-btn em-btn-primary" disabled={submitting} style={{ width: '100%' }}>
          {submitting ? 'Sending Reset Link...' : 'Send Reset Link'}
        </button>
      </form>

      <p style={{ marginTop: '20px', textAlign: 'center', fontSize: '13.5px' }}>
        <Link to="/login" style={{ color: 'var(--accent)', textDecoration: 'underline' }}>
          Back to Sign In
        </Link>
      </p>
    </div>
  );
}
