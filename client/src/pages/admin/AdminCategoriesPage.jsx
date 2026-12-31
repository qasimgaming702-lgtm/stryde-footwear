import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Trash2, Pencil, X } from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import { api } from '../../api/client';
import { useToast } from '../../context/ToastContext';

export default function AdminCategoriesPage() {
  const toast = useToast();
  const [categories, setCategories] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', imageUrl: '', displayOrder: 0, isActive: true });

  const load = useCallback(() => {
    api.get('/admin/categories?includeInactive=true')
      .then((d) => setCategories(d.categories || []))
      .catch((e) => toast.error(e.message));
  }, [toast]);

  useEffect(() => { load(); }, [load]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ name: '', description: '', imageUrl: '', displayOrder: categories.length + 1, isActive: true });
    setModalOpen(true);
  };

  const openEdit = (c) => {
    setEditingId(c.id);
    setForm({ name: c.name, description: c.description, imageUrl: c.imageUrl, displayOrder: c.displayOrder, isActive: c.isActive });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/admin/categories/${editingId}`, form);
        toast.success('Category updated');
      } else {
        await api.post('/admin/categories', form);
        toast.success('Category created');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (c) => {
    if (!window.confirm(`Delete category "${c.name}"?`)) return;
    try {
      await api.del(`/admin/categories/${c.id}`);
      toast.success('Category deleted');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <AdminLayout
      title="Categories"
      subtitle={`${categories.length} footwear lines`}
      actions={
        <button type="button" className="btn-stryde btn-lime btn-sm-stryde" onClick={openCreate}>
          <Plus size={15} /> Add Category
        </button>
      }
    >
      <div className="row g-3">
        {categories.map((c) => (
          <div key={c.id} className="col-md-6 col-xl-4">
            <div className="admin-card h-100 d-flex gap-3 align-items-center">
              <img src={c.imageUrl || '/images/hero-sneaker.jpg'} alt={c.name} style={{ width: 76, height: 76, objectFit: 'cover', flexShrink: 0 }} />
              <div className="flex-grow-1 min-w-0">
                <div className="fw-bold text-white text-truncate">{c.name}</div>
                <div className="small text-lime mb-1">{c.productCount} products</div>
                <div className="small text-secondary text-truncate">{c.description}</div>
              </div>
              <div className="d-flex flex-column gap-1">
                <button type="button" className="btn btn-sm btn-outline-light rounded-0" onClick={() => openEdit(c)}><Pencil size={13} /></button>
                <button type="button" className="btn btn-sm btn-outline-danger rounded-0" onClick={() => handleDelete(c)}><Trash2 size={13} /></button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="admin-modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="admin-modal" style={{ maxWidth: 520 }} onClick={(e) => e.stopPropagation()}>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h3 className="h5 font-display text-uppercase mb-0">{editingId ? 'Edit Category' : 'Add Category'}</h3>
              <button type="button" className="btn btn-sm btn-link text-white p-0" onClick={() => setModalOpen(false)}><X size={20} /></button>
            </div>
            <form onSubmit={handleSave} className="d-flex flex-column gap-3">
              <div>
                <label className="small text-secondary mb-1">Name *</label>
                <input type="text" required className="admin-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div>
                <label className="small text-secondary mb-1">Description</label>
                <textarea rows={2} className="admin-textarea" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
              <div>
                <label className="small text-secondary mb-1">Cover Image URL</label>
                <input type="text" className="admin-input" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} />
              </div>
              <div>
                <label className="small text-secondary mb-1">Display Order</label>
                <input type="number" className="admin-input" value={form.displayOrder} onChange={(e) => setForm({ ...form, displayOrder: Number(e.target.value) })} />
              </div>
              <label className="small d-flex align-items-center gap-2">
                <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
                Active on Storefront
              </label>
              <button type="submit" className="btn-stryde btn-lime">Save Category</button>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
