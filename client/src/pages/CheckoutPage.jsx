import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useCart, useToast } from '../hooks/useContexts';
import * as addressService from '../services/addressService';
import * as orderService from '../services/orderService';
import { formatINR } from '../utils/formatters';
import Breadcrumbs from '../components/ui/Breadcrumbs';
import { EmptyState } from '../components/ui/States';
import { CheckIcon } from '../components/ui/Icons';

const NEW_ADDR_INIT = {
  fullName: '',
  phone: '',
  addressLine1: '',
  addressLine2: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'India',
  addressType: 'Home',
  isDefault: true,
};

export default function CheckoutPage() {
  const { cartItems, subtotal, refreshCart } = useCart();
  const { showToast } = useToast();

  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [loadingAddr, setLoadingAddr] = useState(true);
  const [addingAddr, setAddingAddr] = useState(false);
  const [newAddr, setNewAddr] = useState(NEW_ADDR_INIT);
  const [savingAddr, setSavingAddr] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  useEffect(() => {
    let active = true;
    addressService
      .getAddresses()
      .then((list) => {
        if (!active) return;
        setAddresses(list);
        const def = list.find((a) => a.isDefault) || list[0];
        if (def) setSelectedAddressId(def._id);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingAddr(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleCreateAddress = async (e) => {
    e.preventDefault();
    setSavingAddr(true);
    try {
      const created = await addressService.addAddress(newAddr);
      setAddresses((prev) => [created, ...prev]);
      setSelectedAddressId(created._id);
      setAddingAddr(false);
      setNewAddr(NEW_ADDR_INIT);
      showToast('Shipping address saved.', 'success');
    } catch (err) {
      showToast(err.message || 'Could not save address.', 'error');
    } finally {
      setSavingAddr(false);
    }
  };

  const handlePlaceOrder = async () => {
    if (placingOrder) return;
    if (!selectedAddressId) {
      showToast('Please select or add a shipping address first.', 'warning');
      return;
    }

    setPlacingOrder(true);
    try {
      const order = await orderService.placeOrder({
        addressId: selectedAddressId,
        paymentMethod: 'COD',
      });
      await refreshCart();
      setConfirmedOrder(order);
      showToast('Order placed successfully!', 'success');
    } catch (err) {
      showToast(err.message || 'Unable to place order.', 'error');
    } finally {
      setPlacingOrder(false);
    }
  };

  if (confirmedOrder) {
    return (
      <section className="em-section">
        <div className="em-container" style={{ maxWidth: '640px', textAlign: 'center' }}>
          <div
            style={{
              padding: '48px 32px',
              borderRadius: 'var(--radius-xl)',
              border: '1px solid var(--border-subtle)',
              background: 'var(--bg-surface)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div
              style={{
                width: '54px',
                height: '54px',
                borderRadius: '999px',
                background: 'var(--success-bg)',
                color: 'var(--success)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '16px',
              }}
            >
              <CheckIcon size={24} />
            </div>
            <span className="em-eyebrow">Confirmed</span>
            <h1 style={{ fontSize: '36px', margin: '10px 0' }}>Thank you for your order!</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14.5px', marginBottom: '22px' }}>
              Order <strong>#{confirmedOrder._id.slice(-8).toUpperCase()}</strong> for{' '}
              <strong>{formatINR(confirmedOrder.totalAmount)}</strong> (Cash on Delivery) has been placed.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
              <Link to={`/orders/${confirmedOrder._id}`} className="em-btn em-btn-primary">
                View Order Details
              </Link>
              <Link to="/shop" className="em-btn em-btn-outline">
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="em-section" style={{ paddingTop: '44px' }}>
      <div className="em-container">
        <Breadcrumbs
          items={[
            { label: 'Home', to: '/' },
            { label: 'Bag', to: '/cart' },
            { label: 'Checkout' },
          ]}
        />

        <div style={{ marginBottom: '32px' }}>
          <span className="em-eyebrow">Final Step</span>
          <h1 style={{ fontSize: 'clamp(34px, 4vw, 48px)', marginTop: '10px' }}>Checkout</h1>
        </div>

        {cartItems.length === 0 ? (
          <EmptyState
            title="Your bag is empty"
            message="Add items to your bag before checking out."
            actionLabel="Browse Shop"
            actionTo="/shop"
          />
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '32px', alignItems: 'start' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              {/* Address Selection */}
              <div
                style={{
                  padding: '24px',
                  borderRadius: 'var(--radius-xl)',
                  border: '1px solid var(--border-subtle)',
                  background: 'var(--bg-surface)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <h2 style={{ fontSize: '24px' }}>1. Shipping Address</h2>
                  <button
                    type="button"
                    className="em-btn em-btn-outline em-btn-sm"
                    onClick={() => setAddingAddr((prev) => !prev)}
                  >
                    {addingAddr ? 'Close form' : '+ New Address'}
                  </button>
                </div>

                {addingAddr && (
                  <form
                    onSubmit={handleCreateAddress}
                    style={{
                      padding: '18px',
                      borderRadius: 'var(--radius-lg)',
                      background: 'var(--bg-surface-elevated)',
                      border: '1px solid var(--border-subtle)',
                      marginBottom: '18px',
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                      gap: '12px',
                    }}
                  >
                    <input
                      className="em-input"
                      placeholder="Full Name"
                      required
                      value={newAddr.fullName}
                      onChange={(e) => setNewAddr({ ...newAddr, fullName: e.target.value })}
                    />
                    <input
                      className="em-input"
                      placeholder="Phone"
                      required
                      value={newAddr.phone}
                      onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })}
                    />
                    <input
                      className="em-input"
                      placeholder="Address Line 1"
                      required
                      value={newAddr.addressLine1}
                      onChange={(e) => setNewAddr({ ...newAddr, addressLine1: e.target.value })}
                    />
                    <input
                      className="em-input"
                      placeholder="City"
                      required
                      value={newAddr.city}
                      onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                    />
                    <input
                      className="em-input"
                      placeholder="State"
                      required
                      value={newAddr.state}
                      onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })}
                    />
                    <input
                      className="em-input"
                      placeholder="Postal Code"
                      required
                      value={newAddr.postalCode}
                      onChange={(e) => setNewAddr({ ...newAddr, postalCode: e.target.value })}
                    />
                    <select
                      className="em-select"
                      value={newAddr.addressType}
                      onChange={(e) => setNewAddr({ ...newAddr, addressType: e.target.value })}
                    >
                      <option value="Home">Home</option>
                      <option value="Work">Work</option>
                      <option value="Other">Other</option>
                    </select>
                    <button type="submit" className="em-btn em-btn-primary em-btn-sm" disabled={savingAddr}>
                      {savingAddr ? 'Saving...' : 'Save Address'}
                    </button>
                  </form>
                )}

                {loadingAddr ? (
                  <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Loading addresses...</p>
                ) : addresses.length === 0 ? (
                  <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
                    No addresses found. Click &ldquo;+ New Address&rdquo; above to add one.
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {addresses.map((addr) => (
                      <label
                        key={addr._id}
                        style={{
                          display: 'flex',
                          gap: '12px',
                          padding: '14px',
                          borderRadius: 'var(--radius-md)',
                          border: `1px solid ${selectedAddressId === addr._id ? 'var(--accent)' : 'var(--border-subtle)'}`,
                          background: selectedAddressId === addr._id ? 'var(--accent-bg)' : 'transparent',
                          cursor: 'pointer',
                        }}
                      >
                        <input
                          type="radio"
                          name="shippingAddress"
                          checked={selectedAddressId === addr._id}
                          onChange={() => setSelectedAddressId(addr._id)}
                        />
                        <div style={{ fontSize: '13.5px' }}>
                          <strong>{addr.fullName}</strong> ({addr.addressType || 'Home'})
                          <div style={{ color: 'var(--text-secondary)' }}>
                            {addr.addressLine1}, {addr.city}, {addr.state} {addr.postalCode} · {addr.phone}
                          </div>
                        </div>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              {/* Payment Method */}
              <div
                style={{
                  padding: '24px',
                  borderRadius: 'var(--radius-xl)',
                  border: '1px solid var(--border-subtle)',
                  background: 'var(--bg-surface)',
                }}
              >
                <h2 style={{ fontSize: '24px', marginBottom: '16px' }}>2. Payment Method</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <label
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '14px',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--accent)',
                      background: 'var(--accent-bg)',
                      fontSize: '14px',
                      fontWeight: 500,
                    }}
                  >
                    <input type="radio" name="paymentMethod" checked readOnly />
                    <span>Cash on Delivery (COD) — Pay upon delivery</span>
                  </label>
                  <div
                    style={{
                      padding: '12px 14px',
                      borderRadius: 'var(--radius-md)',
                      border: '1px dashed var(--border-medium)',
                      fontSize: '13px',
                      color: 'var(--text-muted)',
                    }}
                  >
                    Online Payment (Cards / UPI) is currently unavailable — backend payment gateway
                    integration supports Cash on Delivery only.
                  </div>
                </div>
              </div>
            </div>

            {/* Order Summary */}
            <div
              style={{
                padding: '26px',
                borderRadius: 'var(--radius-xl)',
                border: '1px solid var(--border-subtle)',
                background: 'var(--bg-surface-elevated)',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px',
              }}
            >
              <h2 style={{ fontSize: '26px' }}>Order Summary</h2>
              {cartItems.map((item) => (
                <div
                  key={item._id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '13.5px',
                    paddingBottom: '10px',
                    borderBottom: '1px solid var(--border-subtle)',
                  }}
                >
                  <span>
                    {item.product?.name} × {item.quantity}
                  </span>
                  <span className="tabular" style={{ fontWeight: 500 }}>
                    {formatINR((item.product?.price || 0) * item.quantity)}
                  </span>
                </div>
              ))}

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: 'var(--text-secondary)' }}>
                <span>Subtotal</span>
                <span className="tabular">{formatINR(subtotal)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: 'var(--text-secondary)' }}>
                <span>Shipping</span>
                <span>{subtotal >= 999 ? 'Free' : 'Standard'}</span>
              </div>
              <div
                style={{
                  borderTop: '1px solid var(--border-medium)',
                  paddingTop: '14px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '20px',
                  fontWeight: 600,
                }}
              >
                <span>Total</span>
                <span className="tabular">{formatINR(subtotal)}</span>
              </div>

              <button
                type="button"
                className="em-btn em-btn-primary"
                disabled={placingOrder || !selectedAddressId}
                onClick={handlePlaceOrder}
                style={{ width: '100%', marginTop: '8px' }}
              >
                {placingOrder ? 'Placing Order...' : 'Place Order (Cash on Delivery)'}
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
