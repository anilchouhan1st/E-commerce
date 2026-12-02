import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth, useToast } from '../../hooks/useContexts';
import ThemeToggle from '../ui/ThemeToggle';
import {
  ArrowUpRightIcon,
  CloseIcon,
  DashboardIcon,
  LogoutIcon,
  MenuIcon,
  PackageIcon,
  ShoppingBagIconFallback,
  TagIcon,
  UsersIcon,
} from './adminNavIcons';
import './AdminLayout.css';

const NAV_ITEMS = [
  { to: '/admin', label: 'Overview', icon: DashboardIcon, end: true },
  { to: '/admin/products', label: 'Products & Categories', icon: PackageIcon },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingBagIconFallback },
  { to: '/admin/users', label: 'Users', icon: UsersIcon },
  { to: '/admin/coupons', label: 'Coupons & Discounts', icon: TagIcon },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const activeItem =
    NAV_ITEMS.find((i) => (i.end ? location.pathname === i.to : location.pathname.startsWith(i.to))) ||
    NAV_ITEMS[0];

  const handleLogout = async () => {
    await logout();
    showToast('Signed out from EasyMart Admin.', 'info');
    navigate('/login');
  };

  return (
    <div className="em-admin-shell">
      <div
        className={`em-admin-backdrop ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`em-admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Link to="/admin" onClick={() => setSidebarOpen(false)} style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontFamily: 'var(--font-serif)', fontSize: '24px', fontWeight: 500 }}>
                easymart
              </span>
              <span style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.18em', color: 'var(--accent)' }}>
                Admin Console
              </span>
            </Link>
            <button
              type="button"
              className="em-icon-btn em-admin-mobile-toggle"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close sidebar"
            >
              <CloseIcon size={16} />
            </button>
          </div>

          <nav className="em-admin-nav" aria-label="Admin navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) => `em-admin-link ${isActive ? 'active' : ''}`}
                >
                  <Icon size={17} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', borderTop: '1px solid var(--border-subtle)', paddingTop: '16px' }}>
          <Link to="/" className="em-admin-link">
            <ArrowUpRightIcon size={16} />
            <span>View Storefront</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="em-admin-link"
            style={{ background: 'none', textAlign: 'left', width: '100%' }}
          >
            <LogoutIcon size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <div className="em-admin-main">
        <header className="em-admin-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button
              type="button"
              className="em-icon-btn em-admin-mobile-toggle"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
            >
              <MenuIcon size={18} />
            </button>
            <div>
              <div style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.14em', color: 'var(--text-secondary)' }}>
                EasyMart / Admin / {activeItem.label}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <ThemeToggle />
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span className="em-pill em-pill-success">Admin</span>
              <span style={{ fontSize: '13px', fontWeight: 500 }}>{user?.name || user?.email}</span>
            </div>
          </div>
        </header>

        <main className="em-admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
