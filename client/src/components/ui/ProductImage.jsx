import { useState } from 'react';

const PALETTES = [
  ['#dfe7db', '#23523a'],
  ['#e8e4da', '#4c5e4b'],
  ['#dce3e8', '#223843'],
  ['#ebe3e0', '#5a3a31'],
];

function pickPalette(seed) {
  const str = String(seed || 'EasyMart');
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) % PALETTES.length;
  }
  return PALETTES[Math.abs(hash) % PALETTES.length];
}

function isPlaceholderUrl(url) {
  if (!url || typeof url !== 'string') return true;
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (trimmed.includes('example.com')) return true;
  return false;
}

export default function ProductImage({
  src,
  alt = 'Product',
  brand = '',
  category = '',
  className = '',
  style = {},
}) {
  const [failed, setFailed] = useState(false);
  const showFallback = failed || isPlaceholderUrl(src);
  const [bg, ink] = pickPalette(alt + brand);

  if (showFallback) {
    const initials = (brand || alt || 'EM')
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || '')
      .join('');

    return (
      <div
        className={className}
        aria-label={alt}
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px',
          textAlign: 'center',
          background: `radial-gradient(circle at 30% 25%, #ffffff66, transparent 60%), ${bg}`,
          color: ink,
          ...style,
        }}
      >
        <div
          style={{
            width: '56px',
            height: '56px',
            borderRadius: '999px',
            border: `1px solid ${ink}33`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: 'var(--font-serif)',
            fontSize: '20px',
            fontWeight: 500,
            marginBottom: '10px',
            background: '#ffffff55',
          }}
        >
          {initials || 'EM'}
        </div>
        <span
          style={{
            fontSize: '10px',
            textTransform: 'uppercase',
            letterSpacing: '0.16em',
            opacity: 0.75,
            fontWeight: 600,
          }}
        >
          {category || brand || 'EasyMart'}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
      style={{
        width: '100%',
        height: '100%',
        objectFit: 'cover',
        ...style,
      }}
    />
  );
}
