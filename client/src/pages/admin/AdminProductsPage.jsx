import { useState, useMemo } from 'react';
import { useCatalog, useToast } from '../../hooks/useContexts';
import * as productService from '../../services/productService';
import * as categoryService from '../../services/categoryService';
import { formatINR, getCategoryId, getCategoryName } from '../../utils/formatters';
import ProductImage from '../../components/ui/ProductImage';
import Pagination from '../../components/ui/Pagination';
import ConfirmModal from '../../components/ui/ConfirmModal';
import { AlertIcon, CloseIcon, EditIcon, PlusIcon, TrashIcon } from '../../components/ui/Icons';
import './AdminPages.css';

const EMPTY_PRODUCT = {
  name: '',
  brand: '',
  description: '',
  price: '',
  stock: '',
  category_id: '',
  image: '',
  is_active: true,
};

const PAGE_SIZE = 10;

export default function AdminProductsPage() {
  const { products, categories, loading, refreshCatalog } = useCatalog();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [stockFilter, setStockFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [form, setForm] = useState(EMPTY_PRODUCT);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [addingCat, setAddingCat] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = products.filter((p) => {
      if (catFilter && getCategoryId(p) !== catFilter) return false;
      if (stockFilter === 'low' && (Number(p.stock) === 0 || Number(p.stock) > 5)) return false;
      if (stockFilter === 'out' && Number(p.stock) > 0) return false;
      if (q) {
        const hay = `${p.name || ''} ${p.brand || ''} ${getCategoryName(p)}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') list = [...list].sort((a, b) => a.price - b.price);
    else if (sortBy === 'price-desc') list = [...list].sort((a, b) => b.price - a.price);
    else if (sortBy === 'stock-asc') list = [...list].sort((a, b) => a.stock - b.stock);
    else list = [...list].sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));

    return list;
  }, [products, search, catFilter, stockFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const rows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const openCreateModal = () => {
    setEditingProduct(null);
    setForm({
      ...EMPTY_PRODUCT,
      category_id: categories[0]?._id || '',
    });
    setModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setForm({
      name: product.name || '',
      brand: product.brand || '',
      description: product.description || '',
      price: String(product.price ?? ''),
      stock: String(product.stock ?? ''),
      category_id: getCategoryId(product),
      image: product.image || '',
      is_active: product.is_active !== false,
    });
    setModalOpen(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!form.category_id) {
      showToast('Please select an active category.', 'warning');
      return;
    }

    const payload = {
      name: form.name.trim(),
      brand: form.brand.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      stock: Number(form.stock),
      category_id: form.category_id,
      image: form.image.trim(),
      is_active: Boolean(form.is_active),
    };

    if (!Number.isFinite(payload.price) || payload.price < 0 || !Number.isFinite(payload.stock) || payload.stock < 0) {
      showToast('Price and stock must be valid non-negative numbers.', 'error');
      return;
    }

    setSaving(true);
    try {
      if (editingProduct) {
        await productService.updateProduct(editingProduct._id, payload);
        showToast('Product updated.', 'success');
      } else {
        await productService.addProduct(payload);
        showToast('Product added to catalog.', 'success');
      }
      setModalOpen(false);
      await refreshCatalog();
    } catch (err) {
      showToast(err.message || 'Unable to save product.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProduct = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await productService.deleteProduct(deleteTarget._id);
      showToast('Product deleted.', 'info');
      setDeleteTarget(null);
      await refreshCatalog();
    } catch (err) {
      showToast(err.message || 'Could not delete product.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!catName.trim()) return;
    setAddingCat(true);
    try {
      await categoryService.addCategory({
        name: catName.trim(),
        description: catDesc.trim(),
        isActive: true,
      });
      setCatName('');
      setCatDesc('');
      showToast('Category added.', 'success');
      await refreshCatalog();
    } catch (err) {
      showToast(err.message || 'Could not add category.', 'error');
    } finally {
      setAddingCat(false);
    }
  };

  return (
    <div>
      <div className="em-admin-notice">
        <AlertIcon size={18} />
        <div>
          <strong>Server Authorization Notice:</strong> Product and category write endpoints (
          <code>/store/product/*</code>, <code>/categories/*</code>) currently lack backend{' '}
          <code>protect</code> / <code>adminMiddleware</code> enforcement (documented in{' '}
          <code>FRONTEND_API_GAPS.md</code>). File upload endpoints are also absent, so product
          images use URL strings.
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '16px', marginBottom: '24px' }}>
        <div>
          <span className="em-eyebrow">Inventory</span>
          <h1 style={{ fontSize: '36px', marginTop: '8px' }}>Products &amp; Categories</h1>
        </div>
        <button type="button" className="em-btn em-btn-primary em-btn-sm" onClick={openCreateModal}>
          <PlusIcon size={15} />
          <span>Add Product</span>
        </button>
      </div>

      {/* Category Quick Creation Bar */}
      <form
        onSubmit={handleAddCategory}
        style={{
          padding: '16px 20px',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--border-subtle)',
          background: 'var(--bg-surface-elevated)',
          marginBottom: '20px',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '10px',
          alignItems: 'center',
        }}
      >
        <span style={{ fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.12em', color: 'var(--text-secondary)' }}>
          Quick Add Category:
        </span>
        <input
          className="em-input"
          style={{ flex: '1 1 180px', maxWidth: '220px' }}
          placeholder="Category name"
          value={catName}
          onChange={(e) => setCatName(e.target.value)}
        />
        <input
          className="em-input"
          style={{ flex: '1 1 220px' }}
          placeholder="Description (optional)"
          value={catDesc}
          onChange={(e) => setCatDesc(e.target.value)}
        />
        <button type="submit" className="em-btn em-btn-outline em-btn-sm" disabled={addingCat}>
          {addingCat ? 'Adding...' : 'Create Category'}
        </button>
      </form>

      {/* Filters */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '18px' }}>
        <input
          type="search"
          className="em-input"
          style={{ flex: '1 1 220px', maxWidth: '300px' }}
          placeholder="Search products or brands..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
        <select
          className="em-select"
          style={{ width: 'auto' }}
          value={catFilter}
          onChange={(e) => {
            setCatFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          className="em-select"
          style={{ width: 'auto' }}
          value={stockFilter}
          onChange={(e) => {
            setStockFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="all">All Stock Levels</option>
          <option value="low">Low Stock (1–5)</option>
          <option value="out">Out of Stock (0)</option>
        </select>
        <select
          className="em-select"
          style={{ width: 'auto' }}
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
        >
          <option value="newest">Newest</option>
          <option value="price-asc">Price Low→High</option>
          <option value="price-desc">Price High→Low</option>
          <option value="stock-asc">Lowest Stock First</option>
        </select>
      </div>

      {/* Products Table */}
      <div className="em-table-wrap">
        <table className="em-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6}>Loading catalog...</td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={6}>No products match your filters.</td>
              </tr>
            ) : (
              rows.map((product) => (
                <tr key={product._id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ width: '44px', height: '52px', borderRadius: '8px', overflow: 'hidden', flexShrink: 0, background: 'var(--bg-media)' }}>
                        <ProductImage
                          src={product.image}
                          alt={product.name}
                          brand={product.brand}
                          category={getCategoryName(product)}
                        />
                      </div>
                      <div>
                        <div style={{ fontWeight: 500 }}>{product.name}</div>
                        <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{product.brand}</div>
                      </div>
                    </div>
                  </td>
                  <td>{getCategoryName(product)}</td>
                  <td className="tabular" style={{ fontWeight: 500 }}>
                    {formatINR(product.price)}
                  </td>
                  <td className="tabular">
                    <span
                      className={`em-pill ${
                        Number(product.stock) === 0
                          ? 'em-pill-error'
                          : Number(product.stock) <= 5
                            ? 'em-pill-warning'
                            : 'em-pill-success'
                      }`}
                    >
                      {product.stock}
                    </span>
                  </td>
                  <td>
                    <span className={`em-pill ${product.is_active !== false ? 'em-pill-success' : 'em-pill-neutral'}`}>
                      {product.is_active !== false ? 'Active' : 'Hidden'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button
                        type="button"
                        className="em-btn em-btn-outline em-btn-sm"
                        onClick={() => openEditModal(product)}
                      >
                        <EditIcon size={13} />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        className="em-btn em-btn-outline em-btn-sm"
                        onClick={() => setDeleteTarget(product)}
                        aria-label={`Delete ${product.name}`}
                      >
                        <TrashIcon size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Pagination page={safePage} totalPages={totalPages} onPageChange={setPage} />

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => !saving && setModalOpen(false)}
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
              maxWidth: '580px',
              maxHeight: '90vh',
              overflowY: 'auto',
              background: 'var(--bg-surface)',
              borderRadius: 'var(--radius-xl)',
              border: '1px solid var(--border-medium)',
              padding: '28px',
              boxShadow: 'var(--shadow-mega)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '26px' }}>{editingProduct ? 'Edit Product' : 'New Product'}</h2>
              <button type="button" className="em-icon-btn" onClick={() => setModalOpen(false)}>
                <CloseIcon size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="em-field">
                  <label className="em-label">Product Name</label>
                  <input
                    className="em-input"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>
                <div className="em-field">
                  <label className="em-label">Brand</label>
                  <input
                    className="em-input"
                    required
                    value={form.brand}
                    onChange={(e) => setForm({ ...form, brand: e.target.value })}
                  />
                </div>
              </div>

              <div className="em-field">
                <label className="em-label">Description</label>
                <textarea
                  className="em-textarea"
                  rows={3}
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                <div className="em-field">
                  <label className="em-label">Price (INR)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    className="em-input"
                    required
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                  />
                </div>
                <div className="em-field">
                  <label className="em-label">Stock</label>
                  <input
                    type="number"
                    min="0"
                    className="em-input"
                    required
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                  />
                </div>
                <div className="em-field">
                  <label className="em-label">Category</label>
                  <select
                    className="em-select"
                    required
                    value={form.category_id}
                    onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                  >
                    <option value="">Select category</option>
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="em-field">
                <label className="em-label">Image URL</label>
                <input
                  className="em-input"
                  required
                  placeholder="https://..."
                  value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                />
              </div>

              {form.image && (
                <div style={{ width: '100px', height: '100px', borderRadius: '10px', overflow: 'hidden', border: '1px solid var(--border-subtle)' }}>
                  <ProductImage src={form.image} alt={form.name || 'Preview'} brand={form.brand} />
                </div>
              )}

              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13.5px' }}>
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                />
                <span>Active in storefront</span>
              </label>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '8px' }}>
                <button type="button" className="em-btn em-btn-outline em-btn-sm" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="em-btn em-btn-primary em-btn-sm" disabled={saving}>
                  {saving ? 'Saving...' : editingProduct ? 'Save Changes' : 'Add Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete product?"
        message={`Permanently delete "${deleteTarget?.name}" from the catalog?`}
        confirmLabel="Delete Product"
        danger
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDeleteProduct}
      />
    </div>
  );
}
