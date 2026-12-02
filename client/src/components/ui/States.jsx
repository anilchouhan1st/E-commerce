import { Link } from 'react-router-dom';
import { AlertIcon } from './Icons';

export function ProductCardSkeleton() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <div className="em-skeleton" style={{ height: '320px', borderRadius: '0px' }} />
      <div className="em-skeleton" style={{ height: '14px', width: '40%' }} />
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
        <div className="em-skeleton" style={{ height: '22px', width: '65%' }} />
        <div className="em-skeleton" style={{ height: '18px', width: '20%' }} />
      </div>
    </div>
  );
}

export function EmptyState({
  title = 'Nothing here yet',
  message = 'Check back soon or explore our catalog.',
  actionLabel,
  actionTo,
  onAction,
}) {
  return (
    <div
      style={{
        padding: '64px 24px',
        textAlign: 'center',
        borderRadius: 'var(--radius-xl)',
        border: '1px solid var(--border-subtle)',
        background: 'var(--bg-surface-elevated)',
      }}
    >
      <h3 style={{ fontSize: '28px', marginBottom: '10px' }}>{title}</h3>
      <p
        style={{
          maxWidth: '460px',
          margin: '0 auto 24px',
          color: 'var(--text-secondary)',
          fontSize: '14px',
        }}
      >
        {message}
      </p>
      {actionLabel && actionTo && (
        <Link to={actionTo} className="em-btn em-btn-primary">
          {actionLabel}
        </Link>
      )}
      {actionLabel && onAction && (
        <button type="button" onClick={onAction} className="em-btn em-btn-primary">
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export function ErrorState({
  title = 'Something went wrong',
  message = 'We could not load this content right now.',
  onRetry,
}) {
  return (
    <div
      style={{
        padding: '48px 24px',
        textAlign: 'center',
        borderRadius: 'var(--radius-xl)',
        border: '1px solid var(--border-medium)',
        background: 'var(--bg-surface)',
      }}
    >
      <div
        style={{
          width: '44px',
          height: '44px',
          margin: '0 auto 14px',
          borderRadius: '999px',
          background: 'var(--error-bg)',
          color: 'var(--error)',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <AlertIcon size={20} />
      </div>
      <h3 style={{ fontSize: '24px', marginBottom: '8px' }}>{title}</h3>
      <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '20px' }}>
        {message}
      </p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="em-btn em-btn-outline em-btn-sm">
          Try again
        </button>
      )}
    </div>
  );
}
