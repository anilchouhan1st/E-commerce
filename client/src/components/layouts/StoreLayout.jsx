import { Outlet } from 'react-router-dom';
import Navbar from '../store/Navbar';
import Footer from '../store/Footer';
import CartDrawer from '../store/CartDrawer';

export default function StoreLayout() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-page)' }}>
      <Navbar />
      <main style={{ flex: 1 }}>
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />
    </div>
  );
}
