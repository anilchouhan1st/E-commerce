import { Link } from 'react-router-dom';
import { useAuth, useCatalog } from '../../hooks/useContexts';
import { slugify } from '../../utils/formatters';
import './Footer.css';

export default function Footer() {
  const { categories } = useCatalog();
  const { isAuthenticated, isAdmin } = useAuth();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="em-footer">
      <div className="em-footer-grid">
        <div>
          <Link
            to="/"
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: '32px',
              fontWeight: 500,
              letterSpacing: '-0.02em',
              color: 'var(--text-primary)',
            }}
          >
            easymart
          </Link>
          <p
            style={{
              marginTop: '14px',
              maxWidth: '300px',
              fontSize: '14px',
              color: 'var(--text-secondary)',
              lineHeight: 1.65,
            }}
          >
            Thoughtfully curated tech, fashion, home living, and everyday essentials delivered
            across India with honest INR pricing.
          </p>
        </div>

        <div>
          <div className="em-footer-col-title">Shop</div>
          <ul className="em-footer-list">
            <li>
              <Link to="/shop">All Products</Link>
            </li>
            {categories.slice(0, 4).map((cat) => (
              <li key={cat._id}>
                <Link to={`/category/${slugify(cat.name) || cat._id}`}>{cat.name}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <div className="em-footer-col-title">Customer</div>
          <ul className="em-footer-list">
            <li>
              <Link to="/cart">Shopping Bag</Link>
            </li>
            <li>
              <Link to="/wishlist">Wishlist</Link>
            </li>
            {isAuthenticated ? (
              <>
                <li>
                  <Link to="/orders">My Orders</Link>
                </li>
                <li>
                  <Link to="/account">Account & Addresses</Link>
                </li>
              </>
            ) : (
              <>
                <li>
                  <Link to="/login">Sign In</Link>
                </li>
                <li>
                  <Link to="/register">Create Account</Link>
                </li>
              </>
            )}
            {isAdmin && (
              <li>
                <Link to="/admin">Admin Dashboard</Link>
              </li>
            )}
          </ul>
        </div>

        <div>
          <div className="em-footer-col-title">Support</div>
          <ul className="em-footer-list">
            <li style={{ color: 'var(--text-secondary)' }}>Mon – Sat, 9:00 AM – 7:00 PM IST</li>
            <li style={{ color: 'var(--text-secondary)' }}>care@easymart.in</li>
            <li style={{ color: 'var(--text-secondary)' }}>+91 800 120 4490</li>
            <li style={{ color: 'var(--text-secondary)' }}>Cash on Delivery Nationwide</li>
          </ul>
        </div>
      </div>

      <div className="em-footer-trust">
        <span>Complimentary shipping above ₹999</span>
        <span>Verified seller catalog</span>
        <span>Cash on Delivery enabled</span>
        <span>Secure HTTP-only cookie sessions</span>
      </div>

      <div className="em-footer-bottom">
        <span>© {new Date().getFullYear()} EasyMart. All rights reserved.</span>
        <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
          <Link to="/shop">Storefront</Link>
          <button
            type="button"
            onClick={scrollToTop}
            style={{ background: 'none', border: 'none', color: 'inherit', padding: 0 }}
          >
            Back to top ↑
          </button>
        </div>
      </div>
    </footer>
  );
}
