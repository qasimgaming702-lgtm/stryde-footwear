import React, { useEffect, useState, useCallback } from 'react';
import { Star, Trash2, Check, Sparkles } from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import { api } from '../../api/client';
import { useToast } from '../../context/ToastContext';

export default function AdminReviewsPage() {
  const toast = useToast();
  const [reviews, setReviews] = useState([]);

  const load = useCallback(() => {
    api.get('/admin/reviews?all=true').then((d) => setReviews(d.reviews || [])).catch((e) => toast.error(e.message));
  }, [toast]);

  useEffect(() => { load(); }, [load]);

  const toggleFlag = async (r, field) => {
    try {
      await api.patch(`/admin/reviews/${r.id}`, { [field]: !r[field] });
      toast.success('Review updated');
      load();
    } catch (e) {
      toast.error(e.message);
    }
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this review?')) return;
    try {
      await api.del(`/admin/reviews/${id}`);
      toast.success('Review deleted');
      load();
    } catch (e) {
      toast.error(e.message);
    }
  };

  return (
    <AdminLayout title="Customer Reviews" subtitle={`${reviews.length} total reviews`}>
      <div className="row g-3">
        {reviews.map((r) => (
          <div key={r.id} className="col-lg-6">
            <div className="admin-card h-100 d-flex flex-column justify-content-between gap-3">
              <div>
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <div>
                    <div className="d-flex gap-1 mb-1">
                      {Array.from({ length: r.rating }).map((_, i) => <Star key={i} size={13} fill="#D9FF43" color="#D9FF43" />)}
                    </div>
                    <div className="fw-bold text-white">{r.title || 'Customer Review'}</div>
                    <div className="small text-lime">{r.productName || 'General Store'}</div>
                  </div>
                  <div className="d-flex gap-1">
                    {r.isApproved ? <span className="status-pill status-delivered">Approved</span> : <span className="status-pill status-pending">Hidden</span>}
                    {r.isFeatured ? <span className="status-pill status-shipped">Featured</span> : null}
                  </div>
                </div>
                <p className="small text-secondary mb-2">“{r.comment}”</p>
                <div className="small text-white">{r.authorName} <span className="text-secondary">· {r.authorLocation}</span></div>
              </div>
              <div className="d-flex gap-2 pt-2 border-top border-secondary border-opacity-25">
                <button type="button" className="btn btn-sm btn-outline-light rounded-0" onClick={() => toggleFlag(r, 'isApproved')}>
                  <Check size={13} className="me-1" /> {r.isApproved ? 'Hide' : 'Approve'}
                </button>
                <button type="button" className="btn btn-sm btn-outline-warning rounded-0" onClick={() => toggleFlag(r, 'isFeatured')}>
                  <Sparkles size={13} className="me-1" /> {r.isFeatured ? 'Unfeature' : 'Feature'}
                </button>
                <button type="button" className="btn btn-sm btn-outline-danger rounded-0 ms-auto" onClick={() => remove(r.id)}>
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </AdminLayout>
  );
}
