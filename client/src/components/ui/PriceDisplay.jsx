import { formatINR } from '../../utils/formatters';

export default function PriceDisplay({ amount, originalAmount, className = '', size = 'md' }) {
  const sizes = {
    sm: '14px',
    md: '15px',
    lg: '22px',
    xl: '28px',
  };

  const hasDiscount = originalAmount && Number(originalAmount) > Number(amount);

  return (
    <span
      className={`tabular ${className}`}
      style={{
        display: 'inline-flex',
        alignItems: 'baseline',
        gap: '8px',
        fontSize: sizes[size] || sizes.md,
        fontWeight: 500,
        color: 'var(--text-primary)',
      }}
    >
      <span>{formatINR(amount)}</span>
      {hasDiscount && (
        <span
          style={{
            fontSize: '0.82em',
            color: 'var(--text-muted)',
            textDecoration: 'line-through',
            fontWeight: 400,
          }}
        >
          {formatINR(originalAmount)}
        </span>
      )}
    </span>
  );
}
