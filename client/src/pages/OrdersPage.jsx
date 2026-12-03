import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import * as orderService from '../services/orderService';
import { formatDate, formatINR } from '../utils/formatters';
import Breadcrumbs from '../components/ui/Breadcrumbs';
import { EmptyState, ErrorState } from '../components/ui/States';

function statusClass(status) {
  if (status === 'Delivered') return 'em-pill-success';
  if (status === 'Cancelled') return 'em-pill-error';
  if (status === 'Placed' || status === 'Confirmed') return 'em-pill-warning';
  return 'em-pill-neutral';
}

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadOrders = () => {
    setLoading(true);
    setError(null);
    orderService
      .getMyOrders()
      .then((list) => setOrders(list))
      .catch((err) => setError(err.message || 'Failed to load orders'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    let active = true;
    orderService
      .getMyOrders()
      .then((list) => {
        if (active) setOrders(list);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Failed to load orders');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="em-section" style={{ paddingTop: '44px' }}>
      <div className="em-container">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'My Orders' }]} />

        <div style={{ marginBottom: '32px' }}>
          <span className="em-eyebrow">Order History</span>
          <h1 style={{ fontSize: 'clamp(34px, 4vw, 48px)', marginTop: '10px' }}>My Orders</h1>
        </div>

        {error ? (
          <ErrorState message={error} onRetry={loadOrders} />
        ) : loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div className="em-skeleton" style={{ height: '120px' }} />
            <div className="em-skeleton" style={{ height: '120px' }} />
          </div>
        ) : orders.length === 0 ? (
          <EmptyState
            title="No orders placed yet"
            message="Once you place an order, you can track delivery progress and details here."
            actionLabel="Start shopping"
            actionTo="/shop"
          />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            {orders.map((order) => (
              <div
                key={order._id}
                style={{
                  padding: '22px 24px',
                  borderRadius: 'var(--radius-lg)',
                  border: '1px solid var(--border-subtle)',
                  background: 'var(--bg-surface)',
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '16px',
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                    <span className="tabular" style={{ fontWeight: 600, fontSize: '14px' }}>
                      Order #{order._id.slice(-8).toUpperCase()}
                    </span>
                    <span className={`em-pill ${statusClass(order.orderStatus)}`}>
                      {order.orderStatus}
                    </span>
                    <span className="em-pill em-pill-neutral">{order.paymentMethod}</span>
                  </div>
                  <div style={{ fontSize: '13.5px', color: 'var(--text-secondary)' }}>
                    Placed on {formatDate(order.createdAt)} · {order.items?.length || 0}{' '}
                    {order.items?.length === 1 ? 'item' : 'items'}
                  </div>
                  <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                    {order.items?.map((i) => `${i.name} × ${i.quantity}`).join(', ')}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>
                      Total
                    </div>
                    <div className="tabular" style={{ fontSize: '18px', fontWeight: 600 }}>
                      {formatINR(order.totalAmount)}
                    </div>
                  </div>
                  <Link to={`/orders/${order._id}`} className="em-btn em-btn-outline em-btn-sm">
                    View Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
