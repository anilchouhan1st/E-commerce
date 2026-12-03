import { useState, useEffect, useMemo, useCallback } from 'react';
import * as orderService from '../../services/orderService';
import { useToast } from '../../hooks/useContexts';
import { formatDate, formatINR } from '../../utils/formatters';
import Pagination from '../../components/ui/Pagination';
import { ErrorState } from '../../components/ui/States';
import { CloseIcon } from '../../components/ui/Icons';
import './AdminPages.css';

const TRANSITIONS = {
  Placed: ['Confirmed', 'Cancelled'],
  Confirmed: ['Shipped', 'Cancelled'],
  Shipped: ['Delivered'],
  Delivered: [],
  Cancelled: [],
};

export default function AdminOrdersPage() {
  const { showToast } = useToast();

  const [orders, setOrders] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchOrders = useCallback(async (pageNum) => {
    try {
      setLoading(true);
      setError(null);
      const res = await orderService.getAllOrders({ page: pageNum, limit: 20 });
      setOrders(res.orders || []);
      setTotalPages(Math.max(1, res.pages || 1));
    } catch (err) {
      setError(err.message || 'Unable to load orders.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    orderService
      .getAllOrders({ page, limit: 20 })
      .then((res) => {
        if (!active) return;
        setOrders(res.orders || []);
        setTotalPages(Math.max(1, res.pages || 1));
        setError(null);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load orders.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [page]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter && o.orderStatus !== statusFilter) return false;
      if (paymentFilter && o.paymentMethod !== paymentFilter) return false;
      if (q) {
        const hay = `${o._id} ${o.shippingAddress?.fullName || ''} ${o.shippingAddress?.phone || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [orders, search, statusFilter, paymentFilter]);

  const handleStatusChange = async (orderId, nextStatus) => {
    if (!nextStatus) return;
    setUpdatingId(orderId);
    try {
      const updated = await orderService.updateOrderStatus(orderId, nextStatus);
      setOrders((prev) => prev.map((o) => (o._id === orderId ? { ...o, orderStatus: updated.orderStatus } : o)));
      if (selectedOrder?._id === orderId) {
        setSelectedOrder((prev) => (prev ? { ...prev, orderStatus: updated.orderStatus } : prev));
      }
      showToast(`Order updated to ${nextStatus}.`, 'success');
    } catch (err) {
      showToast(err.message || 'Failed to update status.', 'error');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <span className="em-eyebrow">Fulfillment</span>
        <h1 style={{ fontSize: '36px', marginTop: '8px' }}>Order Management</h1>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '18px' }}>
        <input
          type="search"
          className="em-input"
          style={{ flex: '1 1 220px', maxWidth: '300px' }}
          placeholder="Search Order ID or customer..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select className="em-select" style={{ width: 'auto' }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All Statuses</option>
          <option value="Placed">Placed</option>
          <option value="Confirmed">Confirmed</option>
          <option value="Shipped">Shipped</option>
          <option value="Delivered">Delivered</option>
          <option value="Cancelled">Cancelled</option>
        </select>
        <select className="em-select" style={{ width: 'auto' }} value={paymentFilter} onChange={(e) => setPaymentFilter(e.target.value)}>
          <option value="">All Payments</option>
          <option value="COD">COD</option>
          <option value="Online">Online</option>
        </select>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={() => fetchOrders(page)} />
      ) : (
        <div className="em-table-wrap">
          <table className="em-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Items</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8}>Loading orders...</td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={8}>No orders match your criteria.</td>
                </tr>
              ) : (
                filtered.map((order) => {
                  const allowedNext = TRANSITIONS[order.orderStatus] || [];
                  return (
                    <tr key={order._id}>
                      <td className="tabular" style={{ fontWeight: 600 }}>
                        #{order._id.slice(-8).toUpperCase()}
                      </td>
                      <td>
                        <div>{order.shippingAddress?.fullName || 'Customer'}</div>
                        <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                          {order.shippingAddress?.city}
                        </div>
                      </td>
                      <td>{formatDate(order.createdAt)}</td>
                      <td className="tabular">{order.items?.length || 0}</td>
                      <td className="tabular" style={{ fontWeight: 600 }}>
                        {formatINR(order.totalAmount)}
                      </td>
                      <td>
                        <div>{order.paymentMethod}</div>
                        <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>{order.paymentStatus}</div>
                      </td>
                      <td>
                        {allowedNext.length > 0 ? (
                          <select
                            className="em-select"
                            style={{ width: 'auto', padding: '6px 10px', fontSize: '12.5px' }}
                            value=""
                            disabled={updatingId === order._id}
                            onChange={(e) => handleStatusChange(order._id, e.target.value)}
                          >
                            <option value="" disabled>
                              {order.orderStatus} ▾
                            </option>
                            {allowedNext.map((next) => (
                              <option key={next} value={next}>
                                Move to {next}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className="em-pill em-pill-neutral">{order.orderStatus}</span>
                        )}
                      </td>
                      <td>
                        <button
                          type="button"
                          className="em-btn em-btn-outline em-btn-sm"
                          onClick={() => setSelectedOrder(order)}
                        >
                          Inspect
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedOrder(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1000,
            background: 'rgba(10, 22, 16, 0.55)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '18px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '560px',
              maxHeight: '90vh',
              overflowY: 'auto',
              background: 'var(--bg-surface)',
              borderRadius: 'var(--radius-xl)',
              border: '1px solid var(--border-medium)',
              padding: '28px',
              boxShadow: 'var(--shadow-mega)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
              <h2 style={{ fontSize: '24px' }}>Order #{selectedOrder._id.slice(-8).toUpperCase()}</h2>
              <button type="button" className="em-icon-btn" onClick={() => setSelectedOrder(null)}>
                <CloseIcon size={16} />
              </button>
            </div>

            <div style={{ fontSize: '13.5px', color: 'var(--text-secondary)', marginBottom: '18px' }}>
              <strong>Customer:</strong> {selectedOrder.shippingAddress?.fullName} ({selectedOrder.shippingAddress?.phone})
              <br />
              <strong>Ship To:</strong> {selectedOrder.shippingAddress?.addressLine1},{' '}
              {selectedOrder.shippingAddress?.city}, {selectedOrder.shippingAddress?.state}{' '}
              {selectedOrder.shippingAddress?.postalCode}
              <br />
              <strong>Status:</strong> {selectedOrder.orderStatus} · <strong>Payment:</strong>{' '}
              {selectedOrder.paymentMethod} ({selectedOrder.paymentStatus})
            </div>

            <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {selectedOrder.items?.map((item, idx) => (
                <div key={item.product || idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13.5px' }}>
                  <span>
                    {item.name} × {item.quantity}
                  </span>
                  <span className="tabular" style={{ fontWeight: 500 }}>
                    {formatINR(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div style={{ borderTop: '1px solid var(--border-medium)', marginTop: '14px', paddingTop: '14px', display: 'flex', justifyContent: 'space-between', fontWeight: 600 }}>
              <span>Total</span>
              <span className="tabular">{formatINR(selectedOrder.totalAmount)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
