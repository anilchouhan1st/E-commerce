const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const inrPreciseFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatINR(amount, precise = false) {
  const num = Number(amount);
  if (!Number.isFinite(num)) return '₹0';
  return (precise && num % 1 !== 0 ? inrPreciseFormatter : inrFormatter).format(num);
}

export function formatDate(dateInput) {
  if (!dateInput) return '—';
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return String(dateInput);
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function getCategoryName(product) {
  if (!product) return 'Essentials';
  if (product.category_id && typeof product.category_id === 'object' && product.category_id.name) {
    return product.category_id.name;
  }
  if (product.brand) return product.brand;
  return 'Essentials';
}

export function getCategoryId(product) {
  if (!product || !product.category_id) return '';
  if (typeof product.category_id === 'object') {
    return product.category_id._id || '';
  }
  return String(product.category_id);
}
