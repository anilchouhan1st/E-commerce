import { Link } from 'react-router-dom';

export default function Breadcrumbs({ items = [] }) {
  return (
    <nav aria-label="Breadcrumb" style={{ marginBottom: '20px' }}>
      <ol
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: '8px',
          listStyle: 'none',
          margin: 0,
          padding: 0,
          fontSize: '12px',
          color: 'var(--text-secondary)',
        }}
      >
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li key={item.label} style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              {idx > 0 && <span style={{ opacity: 0.45 }}>/</span>}
              {item.to && !isLast ? (
                <Link to={item.to} style={{ textDecoration: 'underline', textUnderlineOffset: '3px' }}>
                  {item.label}
                </Link>
              ) : (
                <span style={{ color: isLast ? 'var(--text-primary)' : 'inherit', fontWeight: isLast ? 500 : 400 }}>
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
