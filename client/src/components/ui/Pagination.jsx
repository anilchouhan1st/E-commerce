export default function Pagination({ page, totalPages, onPageChange }) {
  if (!totalPages || totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
        marginTop: '48px',
        flexWrap: 'wrap',
      }}
    >
      <button
        type="button"
        className="em-btn em-btn-outline em-btn-sm"
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
      >
        Prev
      </button>

      {pages.map((p) => (
        <button
          key={p}
          type="button"
          onClick={() => onPageChange(p)}
          className={`em-btn em-btn-sm ${p === page ? 'em-btn-primary' : 'em-btn-outline'}`}
          style={{ minWidth: '38px', paddingInline: '10px' }}
        >
          {p}
        </button>
      ))}

      <button
        type="button"
        className="em-btn em-btn-outline em-btn-sm"
        onClick={() => onPageChange(page + 1)}
        disabled={page >= totalPages}
      >
        Next
      </button>
    </div>
  );
}
