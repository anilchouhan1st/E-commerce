import { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth, useCart, useCatalog } from '../../hooks/useContexts';
import { slugify } from '../../utils/formatters';
import ThemeToggle from '../ui/ThemeToggle';
import SearchOverlay from './SearchOverlay';
import {
  ArrowUpRightIcon,
  BagIcon,
  ChevronDownIcon,
  CloseIcon,
  DashboardIcon,
  HeartIcon,
  MenuIcon,
  SearchIcon,
  UserIcon,
} from '../ui/Icons';
import './Navbar.css';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin } = useAuth();
  const { cartCount, openDrawer } = useCart();
  const { categories } = useCatalog();
  const navigate = useNavigate();

  const [megaOpen, setMegaOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const megaRef = useRef(null);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const onClickOutside = (e) => {
      if (megaRef.current && !megaRef.current.contains(e.target)) {
        setMegaOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  return (
    <>
      <div className="em-header-wrap">
        <header className="em-header-pill">
          <Link to="/" className="em-wordmark" aria-label="EasyMart Home">
            <span>easymart</span>
            <span className="em-wordmark-dot" />
          </Link>

          <nav className="em-nav-links" aria-label="Primary navigation">
            <NavLink to="/" end className={({ isActive }) => `em-nav-link ${isActive ? 'active' : ''}`}>
              Home
            </NavLink>
            <NavLink to="/shop" className={({ isActive }) => `em-nav-link ${isActive ? 'active' : ''}`}>
              Shop
            </NavLink>

            <div
              className="em-mega-wrap"
              ref={megaRef}
              onMouseEnter={() => setMegaOpen(true)}
              onMouseLeave={() => setMegaOpen(false)}
            >
              <button
                type="button"
                className="em-nav-link"
                onClick={() => setMegaOpen((prev) => !prev)}
                aria-expanded={megaOpen}
              >
                <span>Collections</span>
                <ChevronDownIcon size={14} />
              </button>

              {megaOpen && (
                <div className="em-mega-dropdown">
                  <div className="em-mega-cols">
                    <div>
                      <div className="em-mega-heading">Categories</div>
                      <ul className="em-mega-list">
                        {categories.length > 0 ? (
                          categories.map((cat) => (
                            <li key={cat._id}>
                              <Link
                                to={`/category/${slugify(cat.name) || cat._id}`}
                                onClick={() => setMegaOpen(false)}
                              >
                                {cat.name}
                              </Link>
                            </li>
                          ))
                        ) : (
                          <li>
                            <Link to="/shop" onClick={() => setMegaOpen(false)}>
                              All Essentials
                            </Link>
                          </li>
                        )}
                      </ul>
                    </div>

                    <div>
                      <div className="em-mega-heading">Discover</div>
                      <ul className="em-mega-list">
                        <li>
                          <Link to="/shop?sort=newest" onClick={() => setMegaOpen(false)}>
                            New Arrivals
                          </Link>
                        </li>
                        <li>
                          <Link to="/shop?inStock=true" onClick={() => setMegaOpen(false)}>
                            In Stock Now
                          </Link>
                        </li>
                        <li>
                          <Link to="/orders" onClick={() => setMegaOpen(false)}>
                            My Orders
                          </Link>
                        </li>
                        <li>
                          <Link to="/wishlist" onClick={() => setMegaOpen(false)}>
                            Wishlist
                          </Link>
                        </li>
                      </ul>
                    </div>
                  </div>

                  <div className="em-mega-feature">
                    <div>
                      <div style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.16em', color: '#d0dcc6', marginBottom: '8px' }}>
                        EasyMart Curated
                      </div>
                      <h4 style={{ fontSize: '22px', color: '#faf9f1', lineHeight: 1.2 }}>
                        Everyday objects built to last.
                      </h4>
                    </div>
                    <Link
                      to="/shop"
                      onClick={() => setMegaOpen(false)}
                      className="em-btn em-btn-sm"
                      style={{ background: '#d0dcc6', color: '#16281f', alignSelf: 'flex-start' }}
                    >
                      <span>Browse all</span>
                      <ArrowUpRightIcon size={14} />
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {isAuthenticated && (
              <NavLink to="/orders" className={({ isActive }) => `em-nav-link ${isActive ? 'active' : ''}`}>
                Orders
              </NavLink>
            )}
            {isAdmin && (
              <NavLink to="/admin" className={({ isActive }) => `em-nav-link ${isActive ? 'active' : ''}`}>
                Admin
              </NavLink>
            )}
          </nav>

          <div className="em-header-actions">
            <button
              type="button"
              className="em-icon-btn"
              onClick={() => setSearchOpen(true)}
              aria-label="Search products"
              title="Search (/)"
            >
              <SearchIcon size={17} />
            </button>

            <ThemeToggle />

            <Link
              to="/wishlist"
              className="em-icon-btn em-desktop-only"
              aria-label="Wishlist"
              title="Wishlist"
            >
              <HeartIcon size={17} />
            </Link>

            <button
              type="button"
              className="em-icon-btn"
              onClick={openDrawer}
              aria-label={`Shopping bag with ${cartCount} items`}
              title="Shopping Bag"
            >
              <BagIcon size={17} />
              {cartCount > 0 && <span className="em-bag-count tabular">{cartCount}</span>}
            </button>

            {isAuthenticated ? (
              <Link
                to="/account"
                className="em-icon-btn em-desktop-only"
                aria-label="Account profile"
                title={user?.name || 'My Account'}
              >
                <UserIcon size={17} />
              </Link>
            ) : (
              <Link to="/login" className="em-btn em-btn-outline em-btn-sm em-desktop-only">
                Sign in
              </Link>
            )}

            <button
              type="button"
              onClick={() => navigate('/shop')}
              className="em-btn em-btn-primary em-btn-sm em-desktop-only"
            >
              <span>Shop now</span>
              <ArrowUpRightIcon size={14} />
            </button>

            <button
              type="button"
              className="em-icon-btn em-mobile-trigger"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <MenuIcon size={18} />
            </button>
          </div>
        </header>
      </div>

      {mobileOpen && (
        <div className="em-mobile-menu" role="dialog" aria-modal="true" aria-label="Mobile menu">
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <Link to="/" onClick={() => setMobileOpen(false)} className="em-wordmark">
                <span>easymart</span>
                <span className="em-wordmark-dot" />
              </Link>
              <button
                type="button"
                className="em-btn em-btn-outline em-btn-sm"
                onClick={() => setMobileOpen(false)}
              >
                <CloseIcon size={14} />
                <span>Close</span>
              </button>
            </div>

            <nav>
              <Link to="/" onClick={() => setMobileOpen(false)} className="em-mobile-nav-item">
                <span>Home</span>
                <ArrowUpRightIcon size={18} />
              </Link>
              <Link to="/shop" onClick={() => setMobileOpen(false)} className="em-mobile-nav-item">
                <span>Shop All Products</span>
                <ArrowUpRightIcon size={18} />
              </Link>
              <Link to="/cart" onClick={() => setMobileOpen(false)} className="em-mobile-nav-item">
                <span>Shopping Bag ({cartCount})</span>
                <ArrowUpRightIcon size={18} />
              </Link>
              <Link to="/wishlist" onClick={() => setMobileOpen(false)} className="em-mobile-nav-item">
                <span>Wishlist</span>
                <ArrowUpRightIcon size={18} />
              </Link>
              {isAuthenticated ? (
                <>
                  <Link to="/orders" onClick={() => setMobileOpen(false)} className="em-mobile-nav-item">
                    <span>My Orders</span>
                    <ArrowUpRightIcon size={18} />
                  </Link>
                  <Link to="/account" onClick={() => setMobileOpen(false)} className="em-mobile-nav-item">
                    <span>Account ({user?.name || 'Profile'})</span>
                    <ArrowUpRightIcon size={18} />
                  </Link>
                  {isAdmin && (
                    <Link to="/admin" onClick={() => setMobileOpen(false)} className="em-mobile-nav-item">
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                        <DashboardIcon size={20} /> Admin Dashboard
                      </span>
                      <ArrowUpRightIcon size={18} />
                    </Link>
                  )}
                </>
              ) : (
                <>
                  <Link to="/login" onClick={() => setMobileOpen(false)} className="em-mobile-nav-item">
                    <span>Sign In</span>
                    <ArrowUpRightIcon size={18} />
                  </Link>
                  <Link to="/register" onClick={() => setMobileOpen(false)} className="em-mobile-nav-item">
                    <span>Create Account</span>
                    <ArrowUpRightIcon size={18} />
                  </Link>
                </>
              )}
            </nav>

            {categories.length > 0 && (
              <div style={{ marginTop: '24px' }}>
                <div className="em-mega-heading">Categories</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {categories.map((cat) => (
                    <Link
                      key={cat._id}
                      to={`/category/${slugify(cat.name) || cat._id}`}
                      onClick={() => setMobileOpen(false)}
                      className="em-search-chip"
                    >
                      {cat.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div style={{ marginTop: '32px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <Link
              to="/shop"
              onClick={() => setMobileOpen(false)}
              className="em-btn em-btn-primary"
              style={{ width: '100%' }}
            >
              Shop all products
            </Link>
            <p style={{ textAlign: 'center', fontSize: '12px', color: 'var(--text-secondary)' }}>
              Free shipping across India on orders over ₹999 · COD Available
            </p>
          </div>
        </div>
      )}

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
