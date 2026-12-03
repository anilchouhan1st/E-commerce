import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import * as orderService from '../services/orderService';
import { useToast } from '../hooks/useContexts';
import { formatDate, formatINR } from '../utils/formatters';
import Breadcrumbs from '../components/ui/Breadcrumbs';
import ConfirmModal from '../components/ui/ConfirmModal';
import { ErrorState } from '../components/ui/States';

const STEPS = ['Placed', 'Confirmed', 'Shipped', 'Delivered'];

export default function OrderDetailPage() {
  const { orderId } = useParams();
  const { showToast } = useToast();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    let active = true;
    orderService
      .getOrderDetails(orderId)
      .then((data) => {
        if (active) setOrder(data);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load order details');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [orderId]);

  const handleCancelOrder = async () => {
    setCancelling(true);
    try {
      const updated = await orderService.cancelOrder(orderId);
      setOrder(updated);
      showToast('Order cancelled and stock restored.', 'info');
      setConfirmCancel(false);
    } catch (err) {
      showToast(err.message || 'Unable to cancel order.', 'error');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <section className="em-section" style={{ paddingTop: '44px' }}>
        <div className="em-container">
          <div className="em-skeleton" style={{ height: '320px' }} />
        </div>
      </section>
    );
  }

  if (error || !order) {
    return (
      <section className="em-section">
        <div className="em-container">
          <ErrorState title="Order not found" message={error || 'Could not find this order.'} />
        </div>
      </section>
    );
  }

  const canCancel = ['Placed', 'Confirmed'].includes(order.orderStatus);
  const currentStepIdx = STEPS.indexOf(order.orderStatus);

  return (
    <section className="em-section" style={{ paddingTop: '44px' }}>
      <div className="em-container">
        <Breadcrumbs
          items={[
            { label: 'Home', to: '/' },
            { label: 'My Orders', to: '/orders' },
            { label: `#${order._id.slice(-8).toUpperCase()}` },
          ]}
        />

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '16px', marginBottom: '28px' }}>
          <div>
            <span className="em-eyebrow">Order #{order._id.slice(-8).toUpperCase()}</span>
            <h1 style={{ fontSize: 'clamp(30px, 3.6vw, 44px)', marginTop: '8px' }}>
              Status: {order.orderStatus}
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '4px' }}>
              Placed on {formatDate(order.createdAt)} · Payment: {order.paymentMethod} ({order.paymentStatus})
            </p>
          </div>
          {canCancel && (
            <button
              type="button"
              className="em-btn em-btn-danger em-btn-sm"
              onClick={() => setConfirmCancel(true)}
            >
              Cancel Order
            </button>
          )}
        </div>

        {/* Status Progress Bar */}
        {order.orderStatus !== 'Cancelled' ? (
          <div
            style={{
              padding: '24px',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--border-subtle)',
              background: 'var(--bg-surface-elevated)',
              marginBottom: '28px',
              display: 'grid',
              gridTemplateColumns: 'repeat(4, 1fr)',
              gap: '12px',
            }}
          >
            {STEPS.map((step, idx) => {
              const reached = currentStepIdx >= idx;
              return (
                <div key={step} style={{ borderTop: `3px solid ${reached ? 'var(--accent)' : 'var(--border-subtle)'}`, paddingTop: '10px' }}>
                  <div style={{ fontSize: '12px', fontWeight: reached ? 600 : 400, color: reached ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                    {step}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div
            style={{
              padding: '16px 20px',
              borderRadius: 'var(--radius-md)',
              background: 'var(--error-bg)',
              color: 'var(--error)',
              marginBottom: '28px',
              fontSize: '14px',
            }}
          >
            This order has been cancelled.
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '28px' }}>
          {/* Items */}
          <div
            style={{
              padding: '24px',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--border-subtle)',
              background: 'var(--bg-surface)',
            }}
          >
            <h2 style={{ fontSize: '24px', marginBottom: '16px' }}>Ordered Items</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {order.items?.map((item, idx) => (
                <div
                  key={item.product || idx}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    paddingBottom: '12px',
                    borderBottom: '1px solid var(--border-subtle)',
                    fontSize: '14px',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 500 }}>{item.name}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                      {formatINR(item.price)} × {item.quantity}
                    </div>
                  </div>
                  <div className="tabular" style={{ fontWeight: 600 }}>
                    {formatINR(item.price * item.quantity)}
                  </div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: '16px', display: 'flex', justifyContent: 'space-between', fontWeight: 600, fontSize: '18px' }}>
              <span>Total Paid / Due</span>
              <span className="tabular">{formatINR(order.totalAmount)}</span>
            </div>
          </div>

          {/* Shipping Address */}
          <div
            style={{
              padding: '24px',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--border-subtle)',
              background: 'var(--bg-surface)',
            }}
          >
            <h2 style={{ fontSize: '24px', marginBottom: '16px' }}>Shipping Address</h2>
            {order.shippingAddress && (
              <div style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                  {order.shippingAddress.fullName}
                </div>
                <div>{order.shippingAddress.addressLine1}</div>
                {order.shippingAddress.addressLine2 && <div>{order.shippingAddress.addressLine2}</div>}
                <div>
                  {order.shippingAddress.city}, {order.shippingAddress.state} -{' '}
                  {order.shippingAddress.postalCode}
                </div>
                <div>{order.shippingAddress.country}</div>
                <div style={{ marginTop: '6px' }}>Phone: {order.shippingAddress.phone}</div>
              </div>
            )}
            <Link to="/orders" className="em-btn em-btn-outline em-btn-sm" style={{ marginTop: '20px' }}>
              Back to My Orders
            </Link>
          </div>
        </div>
      </div>

      <ConfirmModal
        open={confirmCancel}
        title="Cancel this order?"
        message="Cancelling will immediately restock these items and close the order."
        confirmLabel="Confirm Cancellation"
        danger
        loading={cancelling}
        onCancel={() => setConfirmCancel(false)}
        onConfirm={handleCancelOrder}
      />
    </section>
  );
}
