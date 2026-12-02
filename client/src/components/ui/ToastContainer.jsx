import { useToast } from '../../hooks/useContexts';
import { AlertIcon, CheckIcon, CloseIcon } from './Icons';

export default function ToastContainer() {
  const { toasts, removeToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        maxWidth: '360px',
        width: 'calc(100vw - 32px)',
      }}
    >
      {toasts.map((toast) => {
        const isError = toast.type === 'error';
        const isSuccess = toast.type === 'success';
        const borderColor = isError
          ? 'var(--error)'
          : isSuccess
            ? 'var(--success)'
            : 'var(--border-medium)';

        return (
          <div
            key={toast.id}
            role="status"
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '12px',
              padding: '14px 16px',
              borderRadius: '14px',
              background: 'var(--bg-surface)',
              border: `1px solid ${borderColor}`,
              boxShadow: 'var(--shadow-mega)',
              color: 'var(--text-primary)',
            }}
          >
            <span
              style={{
                marginTop: '2px',
                color: isError ? 'var(--error)' : isSuccess ? 'var(--success)' : 'var(--accent)',
              }}
            >
              {isSuccess ? <CheckIcon size={16} /> : <AlertIcon size={16} />}
            </span>
            <div style={{ flex: 1, fontSize: '13px', lineHeight: 1.45 }}>
              {toast.title && (
                <div style={{ fontWeight: 600, marginBottom: '2px' }}>{toast.title}</div>
              )}
              <div style={{ color: 'var(--text-secondary)' }}>{toast.message}</div>
            </div>
            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              aria-label="Dismiss notification"
              style={{
                background: 'none',
                border: 'none',
                padding: '2px',
                color: 'var(--text-muted)',
              }}
            >
              <CloseIcon size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
