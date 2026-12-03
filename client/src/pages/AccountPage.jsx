import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth, useToast } from '../hooks/useContexts';
import * as authService from '../services/authService';
import * as addressService from '../services/addressService';
import Breadcrumbs from '../components/ui/Breadcrumbs';
import ConfirmModal from '../components/ui/ConfirmModal';
import { EditIcon, LogoutIcon, MapPinIcon, ShieldIcon, TrashIcon } from '../components/ui/Icons';

const EMPTY_ADDR = {
  fullName: '',
  phone: '',
  addressLine1: '',
  addressLine2: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'India',
  addressType: 'Home',
  isDefault: false,
};

export default function AccountPage() {
  const { user, isAdmin, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [addresses, setAddresses] = useState([]);
  const [addrLoading, setAddrLoading] = useState(true);
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [addrForm, setAddrForm] = useState(EMPTY_ADDR);
  const [addrSubmitting, setAddrSubmitting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    password: '',
    confirmPassword: '',
  });
  const [pwSubmitting, setPwSubmitting] = useState(false);

  const loadAddresses = useCallback(async () => {
    try {
      setAddrLoading(true);
      const list = await addressService.getAddresses();
      setAddresses(list);
    } catch (err) {
      showToast(err.message || 'Could not load addresses', 'error');
    } finally {
      setAddrLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    let active = true;
    addressService
      .getAddresses()
      .then((list) => {
        if (active) setAddresses(list);
      })
      .catch((err) => {
        if (active) showToast(err.message || 'Could not load addresses', 'error');
      })
      .finally(() => {
        if (active) setAddrLoading(false);
      });
    return () => {
      active = false;
    };
  }, [showToast]);

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    setAddrSubmitting(true);
    try {
      if (editingId) {
        await addressService.updateAddress(editingId, addrForm);
        showToast('Address updated.', 'success');
      } else {
        await addressService.addAddress(addrForm);
        showToast('Address added.', 'success');
      }
      setShowAddrForm(false);
      setEditingId(null);
      setAddrForm(EMPTY_ADDR);
      await loadAddresses();
    } catch (err) {
      showToast(err.message || 'Unable to save address.', 'error');
    } finally {
      setAddrSubmitting(false);
    }
  };

  const handleEditAddress = (addr) => {
    setEditingId(addr._id);
    setAddrForm({
      fullName: addr.fullName || '',
      phone: addr.phone || '',
      addressLine1: addr.addressLine1 || '',
      addressLine2: addr.addressLine2 || '',
      city: addr.city || '',
      state: addr.state || '',
      postalCode: addr.postalCode || '',
      country: addr.country || 'India',
      addressType: addr.addressType || 'Home',
      isDefault: Boolean(addr.isDefault),
    });
    setShowAddrForm(true);
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (pwForm.password !== pwForm.confirmPassword) {
      showToast('New passwords do not match.', 'error');
      return;
    }
    setPwSubmitting(true);
    try {
      const res = await authService.changePassword(pwForm);
      showToast(res.message || 'Password updated.', 'success');
      setPwForm({ currentPassword: '', password: '', confirmPassword: '' });
    } catch (err) {
      showToast(err.message || 'Could not update password.', 'error');
    } finally {
      setPwSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    showToast('Signed out cleanly.', 'info');
    navigate('/login');
  };

  return (
    <section className="em-section" style={{ paddingTop: '44px' }}>
      <div className="em-container">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Account' }]} />

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '16px', marginBottom: '36px' }}>
          <div>
            <span className="em-eyebrow">Member Account</span>
            <h1 style={{ fontSize: 'clamp(32px, 4vw, 48px)', marginTop: '10px' }}>
              Welcome, {user?.name || 'Customer'}
            </h1>
          </div>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <Link to="/orders" className="em-btn em-btn-outline em-btn-sm">
              My Orders
            </Link>
            {isAdmin && (
              <Link to="/admin" className="em-btn em-btn-primary em-btn-sm">
                Admin Dashboard
              </Link>
            )}
            <button type="button" onClick={handleLogout} className="em-btn em-btn-outline em-btn-sm">
              <LogoutIcon size={15} />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '28px', alignItems: 'start' }}>
          {/* Profile Card */}
          <div
            style={{
              padding: '28px',
              borderRadius: 'var(--radius-xl)',
              border: '1px solid var(--border-subtle)',
              background: 'var(--bg-surface)',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
            }}
          >
            <h2 style={{ fontSize: '26px' }}>Profile Details</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: '1px solid var(--border-subtle)' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Name</span>
                <span style={{ fontWeight: 500 }}>{user?.name || '—'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: '1px solid var(--border-subtle)' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Email</span>
                <span style={{ fontWeight: 500 }}>{user?.email || '—'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: '1px solid var(--border-subtle)' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Role</span>
                <span className="em-pill em-pill-neutral" style={{ textTransform: 'capitalize' }}>
                  {user?.role || 'user'}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: '1px solid var(--border-subtle)' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Verification</span>
                <span className={`em-pill ${user?.is_verified ? 'em-pill-success' : 'em-pill-warning'}`}>
                  {user?.is_verified ? 'Verified' : 'Pending'}
                </span>
              </div>
              {user?.memberSince && (
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Member Since</span>
                  <span style={{ fontWeight: 500 }}>{user.memberSince}</span>
                </div>
              )}
            </div>

            <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              Note: Profile editing API is not currently exposed by the backend (see FRONTEND_API_GAPS.md).
            </p>
          </div>

          {/* Change Password Card */}
          <div
            style={{
              padding: '28px',
              borderRadius: 'var(--radius-xl)',
              border: '1px solid var(--border-subtle)',
              background: 'var(--bg-surface)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
              <ShieldIcon size={20} />
              <h2 style={{ fontSize: '26px' }}>Change Password</h2>
            </div>

            <form onSubmit={handleChangePassword} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div className="em-field">
                <label htmlFor="cp-current" className="em-label">
                  Current Password
                </label>
                <input
                  id="cp-current"
                  type="password"
                  required
                  className="em-input"
                  value={pwForm.currentPassword}
                  onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                />
              </div>
              <div className="em-field">
                <label htmlFor="cp-new" className="em-label">
                  New Password
                </label>
                <input
                  id="cp-new"
                  type="password"
                  required
                  className="em-input"
                  value={pwForm.password}
                  onChange={(e) => setPwForm({ ...pwForm, password: e.target.value })}
                />
              </div>
              <div className="em-field">
                <label htmlFor="cp-confirm" className="em-label">
                  Confirm New Password
                </label>
                <input
                  id="cp-confirm"
                  type="password"
                  required
                  className="em-input"
                  value={pwForm.confirmPassword}
                  onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
                />
              </div>
              <button type="submit" className="em-btn em-btn-primary em-btn-sm" disabled={pwSubmitting}>
                {pwSubmitting ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          </div>
        </div>

        {/* Addresses Section */}
        <div
          style={{
            marginTop: '36px',
            padding: '28px',
            borderRadius: 'var(--radius-xl)',
            border: '1px solid var(--border-subtle)',
            background: 'var(--bg-surface-elevated)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '22px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <MapPinIcon size={20} />
              <h2 style={{ fontSize: '28px' }}>Saved Addresses</h2>
            </div>
            <button
              type="button"
              className="em-btn em-btn-primary em-btn-sm"
              onClick={() => {
                setEditingId(null);
                setAddrForm(EMPTY_ADDR);
                setShowAddrForm((prev) => !prev);
              }}
            >
              {showAddrForm ? 'Cancel' : '+ Add Address'}
            </button>
          </div>

          {showAddrForm && (
            <form
              onSubmit={handleSaveAddress}
              style={{
                padding: '22px',
                borderRadius: 'var(--radius-lg)',
                background: 'var(--bg-surface)',
                border: '1px solid var(--border-medium)',
                marginBottom: '24px',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: '14px',
              }}
            >
              <div className="em-field">
                <label className="em-label">Full Name</label>
                <input
                  className="em-input"
                  required
                  value={addrForm.fullName}
                  onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })}
                />
              </div>
              <div className="em-field">
                <label className="em-label">Phone</label>
                <input
                  className="em-input"
                  required
                  value={addrForm.phone}
                  onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })}
                />
              </div>
              <div className="em-field">
                <label className="em-label">Address Line 1</label>
                <input
                  className="em-input"
                  required
                  value={addrForm.addressLine1}
                  onChange={(e) => setAddrForm({ ...addrForm, addressLine1: e.target.value })}
                />
              </div>
              <div className="em-field">
                <label className="em-label">Address Line 2 (Optional)</label>
                <input
                  className="em-input"
                  value={addrForm.addressLine2}
                  onChange={(e) => setAddrForm({ ...addrForm, addressLine2: e.target.value })}
                />
              </div>
              <div className="em-field">
                <label className="em-label">City</label>
                <input
                  className="em-input"
                  required
                  value={addrForm.city}
                  onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
                />
              </div>
              <div className="em-field">
                <label className="em-label">State</label>
                <input
                  className="em-input"
                  required
                  value={addrForm.state}
                  onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })}
                />
              </div>
              <div className="em-field">
                <label className="em-label">Postal Code</label>
                <input
                  className="em-input"
                  required
                  value={addrForm.postalCode}
                  onChange={(e) => setAddrForm({ ...addrForm, postalCode: e.target.value })}
                />
              </div>
              <div className="em-field">
                <label className="em-label">Address Type</label>
                <select
                  className="em-select"
                  value={addrForm.addressType}
                  onChange={(e) => setAddrForm({ ...addrForm, addressType: e.target.value })}
                >
                  <option value="Home">Home</option>
                  <option value="Work">Work</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13.5px' }}>
                <input
                  type="checkbox"
                  checked={addrForm.isDefault}
                  onChange={(e) => setAddrForm({ ...addrForm, isDefault: e.target.checked })}
                />
                <span>Set as default address</span>
              </label>
              <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                <button type="submit" className="em-btn em-btn-primary em-btn-sm" disabled={addrSubmitting}>
                  {addrSubmitting ? 'Saving...' : editingId ? 'Save Changes' : 'Save Address'}
                </button>
              </div>
            </form>
          )}

          {addrLoading ? (
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Loading addresses...</p>
          ) : addresses.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
              No saved addresses yet. Add a shipping address to speed up Cash on Delivery checkout.
            </p>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
              {addresses.map((addr) => (
                <div
                  key={addr._id}
                  style={{
                    padding: '18px',
                    borderRadius: 'var(--radius-lg)',
                    background: 'var(--bg-surface)',
                    border: `1px solid ${addr.isDefault ? 'var(--accent)' : 'var(--border-subtle)'}`,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '12px',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <span className="em-pill em-pill-neutral">{addr.addressType || 'Home'}</span>
                      {addr.isDefault && <span className="em-pill em-pill-success">Default</span>}
                    </div>
                    <div style={{ fontWeight: 600, fontSize: '15px' }}>{addr.fullName}</div>
                    <div style={{ fontSize: '13.5px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                      {addr.addressLine1}
                      {addr.addressLine2 ? `, ${addr.addressLine2}` : ''}
                      <br />
                      {addr.city}, {addr.state} - {addr.postalCode}
                      <br />
                      {addr.country} · {addr.phone}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      type="button"
                      className="em-btn em-btn-outline em-btn-sm"
                      onClick={() => handleEditAddress(addr)}
                    >
                      <EditIcon size={13} />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      className="em-btn em-btn-outline em-btn-sm"
                      onClick={() => setDeleteTarget(addr)}
                    >
                      <TrashIcon size={13} />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete address?"
        message={`Remove ${deleteTarget?.addressLine1} from your saved addresses?`}
        confirmLabel="Delete"
        danger
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          try {
            await addressService.deleteAddress(deleteTarget._id);
            showToast('Address removed.', 'info');
            setDeleteTarget(null);
            await loadAddresses();
          } catch (err) {
            showToast(err.message || 'Unable to delete address.', 'error');
          }
        }}
      />
    </section>
  );
}
