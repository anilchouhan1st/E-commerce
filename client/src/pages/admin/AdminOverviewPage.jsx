import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useCatalog } from '../../hooks/useContexts';
import * as orderService from '../../services/orderService';
import { formatDate, formatINR } from '../../utils/formatters';
import { ErrorState } from '../../components/ui/States';
import './AdminPages.css';

const ORDER_STATUSES = ['Placed', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];

export default function AdminOverviewPage() {
  const { products, categories } = useCatalog();
  const [ordersData, setOrdersData] = useState({ orders: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    orderService
      .getAllOrders({ page: 1, limit: 100 })
      .then((res) => {
        if (active) setOrdersData({ orders: res.orders || [], total: res.total || 0 });
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load admin order telemetry.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const orders = ordersData.orders;
  const nonCancelledRevenue = orders
    .filter((o) => o.orderStatus !== 'Cancelled')
    .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);

  const lowStockProducts = products.filter((p) => Number(p.stock) <= 5);
  const statusCounts = ORDER_STATUSES.map((status) => ({
    status,
    count: orders.filter((o) => o.orderStatus === status).length,
  }));

  if (error) {
    return <ErrorState title="Could not load dashboard metrics" message={error} />;
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '16px', marginBottom: '24px' }}>
        <div>
          <span className="em-eyebrow">Admin Overview</span>
          <h1 style={{ fontSize: '36px', marginTop: '8px' }}>Store Performance</h1>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <Link to="/admin/products" className="em-btn em-btn-primary em-btn-sm">
            Manage Products
          </Link>
          <Link to="/admin/orders" className="em-btn em-btn-outline em-btn-sm">
            Manage Orders
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="em-kpi-grid">
        <div className="em-kpi-card">
          <span className="em-kpi-label">Active Revenue (INR)</span>
          <div className="em-kpi-value tabular">{loading ? '—' : formatINR(nonCancelledRevenue)}</div>
          <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
            {ordersData.total > 100
              ? `Calculated from latest 100 of ${ordersData.total} orders`
              : 'Excludes cancelled orders'}
          </span>
        </div>

        <div className="em-kpi-card">
          <span className="em-kpi-label">Total Orders</span>
          <div className="em-kpi-value tabular">{loading ? '—' : ordersData.total}</div>
          <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
            Across COD &amp; Online records
          </span>
        </div>

        <div className="em-kpi-card">
          <span className="em-kpi-label">Active Products</span>
          <div className="em-kpi-value tabular">{products.length}</div>
          <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
            Across {categories.length} active categories
          </span>
        </div>

        <div className="em-kpi-card">
          <span className="em-kpi-label">Low-Stock Alerts</span>
          <div
            className="em-kpi-value tabular"
            style={{ color: lowStockProducts.length > 0 ? 'var(--warning)' : 'var(--success)' }}
          >
            {lowStockProducts.length}
          </div>
          <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
            SKUs with 5 or fewer units
          </span>
        </div>
      </div>

      {/* Status Distribution */}
      <div
        style={{
          padding: '22px 24px',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--border-subtle)',
          background: 'var(--bg-surface)',
          marginBottom: '28px',
        }}
      >
        <h2 style={{ fontSize: '22px', marginBottom: '16px' }}>Order Status Overview</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '12px' }}>
          {statusCounts.map(({ status, count }) => (
            <div
              key={status}
              style={{
                padding: '12px 14px',
                borderRadius: 'var(--radius-md)',
                background: 'var(--bg-surface-elevated)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <div style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.12em', color: 'var(--text-secondary)' }}>
                {status}
              </div>
              <div className="tabular" style={{ fontSize: '22px', fontWeight: 600, marginTop: '4px' }}>
                {loading ? '—' : count}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
        {/* Recent Orders */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <h2 style={{ fontSize: '22px' }}>Recent Orders</h2>
            <Link to="/admin/orders" style={{ fontSize: '13px', color: 'var(--accent)', textDecoration: 'underline' }}>
              View all
            </Link>
          </div>
          <div className="em-table-wrap">
            <table className="em-table" style={{ minWidth: '480px' }}>
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Status</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={4}>Loading orders...</td>
                  </tr>
                ) : orders.length === 0 ? (
                  <tr>
                    <td colSpan={4}>No orders recorded yet.</td>
                  </tr>
                ) : (
                  orders.slice(0, 6).map((order) => (
                    <tr key={order._id}>
                      <td className="tabular">
                        <div style={{ fontWeight: 600 }}>#{order._id.slice(-6).toUpperCase()}</div>
                        <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                          {formatDate(order.createdAt)}
                        </div>
                      </td>
                      <td>{order.shippingAddress?.fullName || 'Customer'}</td>
                      <td>
                        <span className="em-pill em-pill-neutral">{order.orderStatus}</span>
                      </td>
                      <td className="tabular" style={{ fontWeight: 600 }}>
                        {formatINR(order.totalAmount)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Low Stock Table */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <h2 style={{ fontSize: '22px' }}>Low-Stock Products</h2>
            <Link to="/admin/products" style={{ fontSize: '13px', color: 'var(--accent)', textDecoration: 'underline' }}>
              Restock
            </Link>
          </div>
          <div className="em-table-wrap">
            <table className="em-table" style={{ minWidth: '420px' }}>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Stock</th>
                  <th>Price</th>
                </tr>
              </thead>
              <tbody>
                {lowStockProducts.length === 0 ? (
                  <tr>
                    <td colSpan={3}>All products have healthy inventory (&gt; 5 units).</td>
                  </tr>
                ) : (
                  lowStockProducts.slice(0, 6).map((p) => (
                    <tr key={p._id}>
                      <td>
                        <div style={{ fontWeight: 500 }}>{p.name}</div>
                        <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>{p.brand}</div>
                      </td>
                      <td>
                        <span className={`em-pill ${Number(p.stock) === 0 ? 'em-pill-error' : 'em-pill-warning'}`}>
                          {p.stock} left
                        </span>
                      </td>
                      <td className="tabular">{formatINR(p.price)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
