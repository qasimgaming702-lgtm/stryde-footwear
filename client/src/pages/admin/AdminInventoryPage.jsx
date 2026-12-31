import React, { useEffect, useState, useCallback } from 'react';
import { Search, Save } from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import { api } from '../../api/client';
import { useToast } from '../../context/ToastContext';

export default function AdminInventoryPage() {
  const toast = useToast();
  const [inventory, setInventory] = useState([]);
  const [search, setSearch] = useState('');
  const [stockFilter, setStockFilter] = useState('all');
  const [edits, setEdits] = useState({});

  const load = useCallback(() => {
    const sp = new URLSearchParams();
    if (search.trim()) sp.set('search', search.trim());
    if (stockFilter !== 'all') sp.set('stockFilter', stockFilter);
    api.get(`/admin/inventory?${sp.toString()}`)
      .then((d) => setInventory(d.inventory || []))
      .catch((e) => toast.error(e.message));
  }, [search, stockFilter, toast]);

  useEffect(() => { load(); }, [load]);

  const handleSaveStock = async (productId, sizeUk, qty) => {
    try {
      await api.patch(`/admin/products/${productId}/stock`, { sizeUk, stockQty: Number(qty) });
      toast.success(`Updated UK ${sizeUk} stock to ${qty}`);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <AdminLayout title="Size-Specific Inventory" subtitle="Live UK size stock levels — synced immediately with storefront">
      <div className="admin-card mb-3 p-3 d-flex flex-wrap gap-3 align-items-center justify-content-between">
        <div className="d-flex align-items-center gap-2 flex-grow-1" style={{ maxWidth: 420 }}>
          <Search size={17} className="text-secondary" />
          <input
            type="text"
            className="admin-input border-0 bg-transparent"
            placeholder="Search footwear name, SKU, brand..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="d-flex gap-1">
          {[['all', 'All Stock'], ['low', 'Low Stock'], ['out', 'Has Out-of-Stock']].map(([val, label]) => (
            <button
              key={val}
              type="button"
              className={`btn btn-sm rounded-0 ${stockFilter === val ? 'btn-light text-dark fw-bold' : 'btn-outline-secondary'}`}
              onClick={() => setStockFilter(val)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="d-flex flex-column gap-3">
        {inventory.map((item) => (
          <div key={item.id} className="admin-card">
            <div className="d-flex align-items-center justify-content-between gap-3 mb-3 flex-wrap">
              <div className="d-flex align-items-center gap-3">
                <img src={item.image || '/images/hero-sneaker.jpg'} alt={item.name} style={{ width: 54, height: 48, objectFit: 'cover' }} />
                <div>
                  <div className="fw-bold text-white">{item.name}</div>
                  <div className="small text-secondary">{item.brand} · {item.categoryName} · {item.sku}</div>
                </div>
              </div>
              <span className={`badge rounded-0 ${item.totalStock === 0 ? 'bg-danger' : item.totalStock <= 15 ? 'bg-warning text-dark' : 'bg-success'}`}>
                Total: {item.totalStock} pairs
              </span>
            </div>

            <div className="row g-2">
              {item.variants.map((v) => {
                const editKey = `${item.id}-${v.sizeUk}`;
                const val = edits[editKey] !== undefined ? edits[editKey] : v.stockQty;
                return (
                  <div key={v.sizeUk} className="col-6 col-sm-4 col-md-2">
                    <div className="p-2" style={{ background: '#0F0F0F', border: `1px solid ${v.stockQty === 0 ? 'rgba(239,68,68,0.5)' : 'rgba(255,255,255,0.1)'}` }}>
                      <div className="d-flex justify-content-between small mb-1">
                        <span className="fw-bold text-lime">UK {v.sizeUk}</span>
                        {v.stockQty === 0 && <span className="text-danger" style={{ fontSize: '0.65rem' }}>OUT</span>}
                      </div>
                      <div className="d-flex gap-1">
                        <input
                          type="number"
                          min="0"
                          className="admin-input p-1 px-2 text-center small"
                          value={val}
                          onChange={(e) => setEdits((prev) => ({ ...prev, [editKey]: e.target.value }))}
                        />
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-light rounded-0 px-2"
                          title="Save stock"
                          onClick={() => handleSaveStock(item.id, v.sizeUk, val)}
                        >
                          <Save size={12} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </AdminLayout>
  );
}
