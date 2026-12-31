import React, { useEffect, useState, useCallback } from 'react';
import { Search, Eye, X } from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import { api, formatMoney } from '../../api/client';
import { useToast } from '../../context/ToastContext';

const STATUSES = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

export default function AdminOrdersPage() {
  const toast = useToast();
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);

  const load = useCallback(() => {
    const sp = new URLSearchParams();
    if (statusFilter !== 'All') sp.set('status', statusFilter);
    if (search.trim()) sp.set('search', search.trim());
    api.get(`/admin/orders?${sp.toString()}`)
      .then((d) => setOrders(d.orders || []))
      .catch((e) => toast.error(e.message));
  }, [statusFilter, search, toast]);

  useEffect(() => { load(); }, [load]);

  const changeStatus = async (orderId, status) => {
    try {
      await api.patch(`/admin/orders/${orderId}/status`, { status });
      toast.success(`Order updated to ${status}`);
      load();
      if (selected && selected.id === orderId) {
        setSelected({ ...selected, status });
      }
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <AdminLayout title="Orders Management" subtitle={`${orders.length} orders matching filters`}>
      <div className="admin-card mb-3 p-3 d-flex flex-wrap gap-3 align-items-center justify-content-between">
        <div className="d-flex align-items-center gap-2 flex-grow-1" style={{ maxWidth: 400 }}>
          <Search size={17} className="text-secondary" />
          <input
            type="text"
            className="admin-input border-0 bg-transparent"
            placeholder="Search order ID, customer, email, city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="d-flex gap-1 flex-wrap">
          {['All', ...STATUSES].map((s) => (
            <button
              key={s}
              type="button"
              className={`btn btn-sm rounded-0 ${statusFilter === s ? 'btn-light text-dark fw-bold' : 'btn-outline-secondary'}`}
              onClick={() => setStatusFilter(s)}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="admin-card p-0 overflow-hidden">
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Items</th>
                <th>City</th>
                <th>Total</th>
                <th>Status</th>
                <th className="text-end">Details</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="fw-bold text-lime">{o.orderNumber}</td>
                  <td>
                    <div className="fw-bold text-white small">{o.customerName}</div>
                    <div className="text-secondary" style={{ fontSize: '0.72rem' }}>{o.customerEmail}</div>
                  </td>
                  <td className="small">{o.items.reduce((s, i) => s + i.quantity, 0)} pairs</td>
                  <td className="small text-secondary">{o.city}</td>
                  <td className="fw-bold">{formatMoney(o.grandTotal)}</td>
                  <td>
                    <select
                      className="admin-select py-1 px-2 small"
                      style={{ width: 138 }}
                      value={o.status}
                      onChange={(e) => changeStatus(o.id, e.target.value)}
                    >
                      {STATUSES.map((st) => <option key={st} value={st}>{st}</option>)}
                    </select>
                  </td>
                  <td className="text-end">
                    <button type="button" className="btn btn-sm btn-outline-light rounded-0" onClick={() => setSelected(o)}>
                      <Eye size={14} /> View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selected && (
        <div className="admin-modal-overlay" onClick={() => setSelected(null)}>
          <div className="admin-modal" style={{ maxWidth: 680 }} onClick={(e) => e.stopPropagation()}>
            <div className="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom border-secondary border-opacity-25">
              <div>
                <div className="text-lime small fw-bold">{selected.orderNumber}</div>
                <h3 className="h5 font-display text-uppercase mb-0">Order Details</h3>
              </div>
              <button type="button" className="btn btn-sm btn-link text-white p-0" onClick={() => setSelected(null)}><X size={22} /></button>
            </div>
            <div className="row g-3 small mb-4">
              <div className="col-sm-6">
                <div className="text-secondary text-uppercase mb-1">Customer</div>
                <div className="fw-bold text-white">{selected.customerName}</div>
                <div>{selected.customerEmail}</div>
                <div>{selected.customerPhone}</div>
              </div>
              <div className="col-sm-6">
                <div className="text-secondary text-uppercase mb-1">Shipping Address</div>
                <div>{selected.shippingAddress}</div>
                <div>{selected.city}, {selected.postalCode}</div>
                <div className="mt-1"><span className={`status-pill status-${selected.status.toLowerCase()}`}>{selected.status}</span></div>
              </div>
            </div>
            <div className="mb-4">
              {selected.items.map((item) => (
                <div key={item.id} className="d-flex align-items-center justify-content-between py-2 border-bottom border-secondary border-opacity-25">
                  <div className="d-flex align-items-center gap-3">
                    <img src={item.productImage || '/images/hero-sneaker.jpg'} alt="" style={{ width: 48, height: 48, objectFit: 'cover' }} />
                    <div>
                      <div className="fw-bold small text-white">{item.productName}</div>
                      <div className="text-secondary" style={{ fontSize: '0.72rem' }}>UK {item.sizeUk} · {item.color} · ×{item.quantity}</div>
                    </div>
                  </div>
                  <div className="fw-bold small">{formatMoney(item.lineTotal)}</div>
                </div>
              ))}
            </div>
            <div className="d-flex justify-content-between fw-bold h5 mb-0">
              <span>Grand Total</span>
              <span className="text-lime">{formatMoney(selected.grandTotal)}</span>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
