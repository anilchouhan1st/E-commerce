import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart, useToast } from '../../hooks/useContexts';
import { getCategoryName } from '../../utils/formatters';
import ProductImage from '../ui/ProductImage';
import PriceDisplay from '../ui/PriceDisplay';
import { HeartIcon, PlusIcon } from '../ui/Icons';
import './ProductCard.css';

export default function ProductCard({ product, badgeLabel }) {
  const { addItem } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [adding, setAdding] = useState(false);

  if (!product) return null;

  const categoryName = getCategoryName(product);
  const outOfStock = Number(product.stock) <= 0;
  const lowStock = !outOfStock && Number(product.stock) <= 5;
  const computedBadge = outOfStock
    ? 'Sold Out'
    : lowStock
      ? `Only ${product.stock} left`
      : badgeLabel || '';

  const handleQuickAdd = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock || adding) return;

    setAdding(true);
    const res = await addItem(product._id, 1, true);
    setAdding(false);
    if (res?.requiresAuth) {
      navigate('/login', { state: { from: `/product/${product._id}` } });
    }
  };

  const handleWishlistClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    showToast(
      'Wishlist sync requires backend wishlist endpoints (see /wishlist for status).',
      'info',
      'Wishlist unavailable'
    );
  };

  return (
    <article className="em-product-card">
      <div className="em-product-media">
        <Link to={`/product/${product._id}`} className="em-product-media-link" aria-label={product.name}>
          <ProductImage
            src={product.image}
            alt={product.name}
            brand={product.brand}
            category={categoryName}
          />
        </Link>

        {computedBadge && (
          <span className={`em-product-badge ${outOfStock ? 'em-product-badge-out' : ''}`}>
            {computedBadge}
          </span>
        )}

        <button
          type="button"
          className="em-product-wishlist-btn"
          onClick={handleWishlistClick}
          aria-label="Save to wishlist"
          title="Wishlist status"
        >
          <HeartIcon size={15} />
        </button>

        <button
          type="button"
          className="em-product-quick-add"
          onClick={handleQuickAdd}
          disabled={outOfStock || adding}
          aria-label={outOfStock ? 'Out of stock' : `Add ${product.name} to bag`}
          title={outOfStock ? 'Out of stock' : 'Quick add to bag'}
        >
          <PlusIcon size={17} />
        </button>
      </div>

      <div className="em-product-meta">
        <span>{categoryName}</span>
        {product.brand && (
          <>
            <span className="em-product-dot" />
            <span>{product.brand}</span>
          </>
        )}
      </div>

      <div className="em-product-title-row">
        <Link to={`/product/${product._id}`} className="em-product-title">
          {product.name}
        </Link>
        <PriceDisplay amount={product.price} />
      </div>

      {product.description && <p className="em-product-desc">{product.description}</p>}
    </article>
  );
}
