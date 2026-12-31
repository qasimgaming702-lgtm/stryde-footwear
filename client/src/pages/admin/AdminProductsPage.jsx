import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Pencil, Trash2, Upload, X, Search } from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import { api, formatMoney } from '../../api/client';
import { useToast } from '../../context/ToastContext';

const DEFAULT_SIZES = ['6', '7', '8', '9', '10', '11'];

const EMPTY_FORM = {
  name: '',
  sku: '',
  brand: 'STRYDE',
  categoryId: '',
  gender: 'Unisex',
  collection: 'Core',
  description: '',
  regularPrice: '',
  salePrice: '',
  colorsText: 'Obsidian Black:#111111, Electric Lime:#D9FF43',
  imageUrls: [],
  imageUrlInput: '',
  variants: DEFAULT_SIZES.map((sizeUk) => ({ sizeUk, stockQty: 8 })),
  isFeatured: false,
  isNewDrop: true,
  isTrending: false,
  isBestSeller: false,
  isLimitedEdition: false,
  isActive: true,
};

function parseColorsText(text) {
  return String(text || '')
    .split(',')
    .map((part) => {
      const [name, hex] = part.split(':').map((s) => s.trim());
      if (!name) return null;
      return { name, hex: hex || '#111111' };
    })
    .filter(Boolean);
}

function colorsToText(colors) {
  if (!Array.isArray(colors)) return '';
  return colors.map((c) => `${c.name}:${c.hex || '#111111'}`).join(', ');
}

export default function AdminProductsPage() {
  const toast = useToast();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [pRes, cRes] = await Promise.all([
        api.get(`/admin/products?limit=100&includeInactive=true${search ? `&search=${encodeURIComponent(search)}` : ''}`),
        api.get('/admin/categories?includeInactive=true'),
      ]);
      setProducts(pRes.products || []);
      setCategories(cRes.categories || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, categoryId: categories[0]?.id || '' });
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditingId(p.id);
    setForm({
      name: p.name,
      sku: p.sku,
      brand: p.brand,
      categoryId: p.categoryId,
      gender: p.gender,
      collection: p.collection,
      description: p.description,
      regularPrice: p.regularPrice,
      salePrice: p.salePrice ?? '',
      colorsText: colorsToText(p.colors),
      imageUrls: (p.images || []).map((i) => i.url),
      imageUrlInput: '',
      variants: (p.variants || []).length
        ? p.variants.map((v) => ({ sizeUk: v.sizeUk, stockQty: v.stockQty }))
        : DEFAULT_SIZES.map((sizeUk) => ({ sizeUk, stockQty: 0 })),
      isFeatured: p.isFeatured,
      isNewDrop: p.isNewDrop,
      isTrending: p.isTrending,
      isBestSeller: p.isBestSeller,
      isLimitedEdition: p.isLimitedEdition,
      isActive: p.isActive,
    });
    setModalOpen(true);
  };

  const handleUpload = async (e) => {
    const files = e.target.files;
    if (!files || !files.length) return;
    setUploading(true);
    try {
      const fd = new FormData();
      Array.from(files).forEach((f) => fd.append('images', f));
      const res = await api.upload('/admin/products/upload', fd);
      setForm((prev) => ({ ...prev, imageUrls: [...prev.imageUrls, ...(res.urls || [])] }));
      toast.success(`Uploaded ${res.urls.length} image(s)`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploading(false);
    }
  };

  const addImageUrl = () => {
    if (!form.imageUrlInput.trim()) return;
    setForm((prev) => ({
      ...prev,
      imageUrls: [...prev.imageUrls, prev.imageUrlInput.trim()],
      imageUrlInput: '',
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        sku: form.sku,
        brand: form.brand,
        categoryId: Number(form.categoryId),
        gender: form.gender,
        collection: form.collection,
        description: form.description,
        regularPrice: Number(form.regularPrice),
        salePrice: form.salePrice !== '' ? Number(form.salePrice) : null,
        colors: parseColorsText(form.colorsText),
        imageUrls: form.imageUrls,
        variants: form.variants.map((v) => ({ sizeUk: v.sizeUk, stockQty: Number(v.stockQty) || 0 })),
        isFeatured: form.isFeatured,
        isNewDrop: form.isNewDrop,
        isTrending: form.isTrending,
        isBestSeller: form.isBestSeller,
        isLimitedEdition: form.isLimitedEdition,
        isActive: form.isActive,
      };
      if (editingId) {
        await api.put(`/admin/products/${editingId}`, payload);
        toast.success('Product updated — storefront synced!');
      } else {
        await api.post('/admin/products', payload);
        toast.success('Product created — live on storefront!');
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (p) => {
    if (!window.confirm(`Delete "${p.name}" permanently?`)) return;
    try {
      await api.del(`/admin/products/${p.id}`);
      toast.success('Product deleted');
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const updateVariantRow = (idx, key, val) => {
    setForm((prev) => ({
      ...prev,
      variants: prev.variants.map((v, i) => (i === idx ? { ...v, [key]: val } : v)),
    }));
  };

  return (
    <AdminLayout
      title="Products Management"
      subtitle={`${products.length} products in SQLite catalog`}
      actions={
        <button type="button" className="btn-stryde btn-lime btn-sm-stryde" onClick={openCreate}>
          <Plus size={15} /> Add Product
        </button>
      }
    >
      <div className="admin-card mb-3 p-3 d-flex align-items-center gap-2">
        <Search size={17} className="text-secondary" />
        <input
          type="text"
          className="admin-input border-0 bg-transparent"
          placeholder="Search by product name, SKU, brand, or category..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="admin-card p-0 overflow-hidden">
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>SKU</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Flags</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="text-center py-4 text-secondary">Loading products...</td></tr>
              ) : products.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-4 text-secondary">No products found.</td></tr>
              ) : (
                products.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div className="d-flex align-items-center gap-3">
                        <img src={p.primaryImage || '/images/hero-sneaker.jpg'} alt={p.name} style={{ width: 48, height: 42, objectFit: 'cover' }} />
                        <div>
                          <div className="fw-bold text-white small">{p.name}</div>
                          <div className="text-secondary" style={{ fontSize: '0.72rem' }}>{p.brand} · {p.gender}</div>
                        </div>
                      </div>
                    </td>
                    <td className="small text-secondary">{p.sku}</td>
                    <td className="small">{p.categoryName}</td>
                    <td className="small">
                      <div className="fw-bold text-white">{formatMoney(p.effectivePrice)}</div>
                      {p.isOnSale && <div className="text-secondary text-decoration-line-through" style={{ fontSize: '0.7rem' }}>{formatMoney(p.regularPrice)}</div>}
                    </td>
                    <td>
                      <span className={`badge rounded-0 ${p.totalStock === 0 ? 'bg-danger' : p.totalStock <= 10 ? 'bg-warning text-dark' : 'bg-success'}`}>
                        {p.totalStock} pairs
                      </span>
                    </td>
                    <td>
                      <div className="d-flex gap-1 flex-wrap">
                        {p.isNewDrop && <span className="status-pill status-shipped">New</span>}
                        {p.isFeatured && <span className="status-pill status-confirmed">Feat</span>}
                        {p.isBestSeller && <span className="status-pill status-delivered">Best</span>}
                        {!p.isActive && <span className="status-pill status-cancelled">Hidden</span>}
                      </div>
                    </td>
                    <td className="text-end text-nowrap">
                      <button type="button" className="btn btn-sm btn-outline-light rounded-0 me-1" onClick={() => openEdit(p)} aria-label="Edit">
                        <Pencil size={13} />
                      </button>
                      <button type="button" className="btn btn-sm btn-outline-danger rounded-0" onClick={() => handleDelete(p)} aria-label="Delete">
                        <Trash2 size={13} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="admin-modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="d-flex justify-content-between align-items-center mb-4 pb-3 border-bottom border-secondary border-opacity-25">
              <h2 className="h5 fw-bold text-uppercase mb-0 font-display">
                {editingId ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button type="button" className="btn btn-sm btn-link text-white p-0" onClick={() => setModalOpen(false)}>
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleSave}>
              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label className="small text-secondary mb-1">Product Name *</label>
                  <input type="text" required className="admin-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                </div>
                <div className="col-md-3">
                  <label className="small text-secondary mb-1">SKU *</label>
                  <input type="text" required className="admin-input" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} />
                </div>
                <div className="col-md-3">
                  <label className="small text-secondary mb-1">Brand *</label>
                  <input type="text" required className="admin-input" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} />
                </div>
                <div className="col-md-4">
                  <label className="small text-secondary mb-1">Category *</label>
                  <select required className="admin-select" value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
                    <option value="">Select Category</option>
                    {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div className="col-md-4">
                  <label className="small text-secondary mb-1">Regular Price ($) *</label>
                  <input type="number" step="0.01" min="1" required className="admin-input" value={form.regularPrice} onChange={(e) => setForm({ ...form, regularPrice: e.target.value })} />
                </div>
                <div className="col-md-4">
                  <label className="small text-secondary mb-1">Sale Price ($ optional)</label>
                  <input type="number" step="0.01" min="0" className="admin-input" value={form.salePrice} onChange={(e) => setForm({ ...form, salePrice: e.target.value })} />
                </div>
                <div className="col-md-4">
                  <label className="small text-secondary mb-1">Gender</label>
                  <select className="admin-select" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
                    <option>Unisex</option>
                    <option>Men</option>
                    <option>Women</option>
                    <option>Kids</option>
                  </select>
                </div>
                <div className="col-md-4">
                  <label className="small text-secondary mb-1">Collection</label>
                  <input type="text" className="admin-input" value={form.collection} onChange={(e) => setForm({ ...form, collection: e.target.value })} />
                </div>
                <div className="col-md-4">
                  <label className="small text-secondary mb-1">Colors (Name:#Hex, ...)</label>
                  <input type="text" className="admin-input" value={form.colorsText} onChange={(e) => setForm({ ...form, colorsText: e.target.value })} />
                </div>
                <div className="col-12">
                  <label className="small text-secondary mb-1">Description</label>
                  <textarea rows={3} className="admin-textarea" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                </div>
              </div>

              {/* Images */}
              <div className="mb-4 p-3" style={{ background: '#0F0F0F', border: '1px solid rgba(255,255,255,0.1)' }}>
                <div className="d-flex justify-content-between align-items-center mb-2 flex-wrap gap-2">
                  <label className="small text-lime fw-bold text-uppercase mb-0">Product Photographs</label>
                  <label className="btn btn-sm btn-outline-light rounded-0 mb-0 d-inline-flex align-items-center gap-1" style={{ cursor: 'pointer' }}>
                    <Upload size={13} /> {uploading ? 'Uploading...' : 'Upload Files'}
                    <input type="file" multiple accept="image/*" hidden onChange={handleUpload} />
                  </label>
                </div>
                <div className="d-flex gap-2 mb-3">
                  <input
                    type="text"
                    className="admin-input"
                    placeholder="Or paste image URL (https://...)"
                    value={form.imageUrlInput}
                    onChange={(e) => setForm({ ...form, imageUrlInput: e.target.value })}
                  />
                  <button type="button" className="btn btn-sm btn-outline-light rounded-0" onClick={addImageUrl}>Add</button>
                </div>
                <div className="d-flex gap-2 flex-wrap">
                  {form.imageUrls.map((url, idx) => (
                    <div key={`${url}-${idx}`} className="position-relative" style={{ width: 84, height: 70 }}>
                      <img src={url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', border: idx === 0 ? '2px solid #D9FF43' : '1px solid #444' }} />
                      <button
                        type="button"
                        className="btn btn-danger btn-sm p-0 position-absolute top-0 end-0 rounded-0"
                        style={{ width: 20, height: 20, lineHeight: 1 }}
                        onClick={() => setForm((prev) => ({ ...prev, imageUrls: prev.imageUrls.filter((_, i) => i !== idx) }))}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* UK Size Inventory Matrix */}
              <div className="mb-4 p-3" style={{ background: '#0F0F0F', border: '1px solid rgba(255,255,255,0.1)' }}>
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <label className="small text-lime fw-bold text-uppercase mb-0">UK Sizes &amp; Stock Quantities</label>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-light rounded-0"
                    onClick={() => setForm((prev) => ({ ...prev, variants: [...prev.variants, { sizeUk: '', stockQty: 0 }] }))}
                  >
                    + Add Size
                  </button>
                </div>
                <div className="row g-2">
                  {form.variants.map((v, idx) => (
                    <div key={idx} className="col-6 col-sm-4 col-md-2">
                      <div className="d-flex gap-1 align-items-center">
                        <input
                          type="text"
                          className="admin-input p-1 px-2 text-center small"
                          placeholder="UK"
                          value={v.sizeUk}
                          onChange={(e) => updateVariantRow(idx, 'sizeUk', e.target.value)}
                        />
                        <input
                          type="number"
                          min="0"
                          className="admin-input p-1 px-2 text-center small"
                          value={v.stockQty}
                          onChange={(e) => updateVariantRow(idx, 'stockQty', e.target.value)}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Flags */}
              <div className="d-flex flex-wrap gap-4 mb-4 small">
                {[
                  ['isFeatured', 'Featured'],
                  ['isNewDrop', 'New Drop'],
                  ['isTrending', 'Trending'],
                  ['isBestSeller', 'Best Seller'],
                  ['isLimitedEdition', 'Limited Edition'],
                  ['isActive', 'Active on Store'],
                ].map(([key, label]) => (
                  <label key={key} className="d-flex align-items-center gap-2">
                    <input type="checkbox" checked={Boolean(form[key])} onChange={(e) => setForm({ ...form, [key]: e.target.checked })} />
                    {label}
                  </label>
                ))}
              </div>

              <div className="d-flex justify-content-end gap-2">
                <button type="button" className="btn-stryde btn-outline-light btn-sm-stryde" onClick={() => setModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn-stryde btn-lime btn-sm-stryde" disabled={saving}>
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
