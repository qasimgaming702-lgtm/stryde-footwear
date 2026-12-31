import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, Truck, Banknote } from 'lucide-react';
import StorefrontLayout from '../components/StorefrontLayout';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { api, formatMoney } from '../api/client';

export default function CheckoutPage() {
  const { items, summary, clearCart } = useCart();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    shippingAddress: '',
    city: '',
    postalCode: '',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        items: items.map((i) => ({
          productId: i.productId,
          sizeUk: i.sizeUk,
          color: i.color,
          quantity: i.quantity,
        })),
      };
      const data = await api.post('/orders', payload);
      clearCart();
      toast.success(`Order ${data.order.orderNumber} confirmed!`);
      navigate(`/order-confirmation/${data.order.orderNumber}`);
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <StorefrontLayout>
        <div className="stryde-container py-5 text-center">
          <h1 className="section-title mb-3">Your Bag Is Empty</h1>
          <p className="text-graphite mb-4">Add footwear to your bag before checking out.</p>
          <Link to="/shop" className="btn-stryde btn-lime">Shop Collection</Link>
        </div>
      </StorefrontLayout>
    );
  }

  return (
    <StorefrontLayout>
      <section className="stryde-section pt-5">
        <div className="stryde-container">
          <div className="section-eyebrow">Secure Express Checkout</div>
          <h1 className="section-title mb-4">Complete Your Order</h1>

          {error && <div className="alert alert-danger rounded-0 mb-4">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="row g-4">
              <div className="col-lg-7">
                <div className="bg-white border p-4 mb-4">
                  <h3 className="h6 fw-bold text-uppercase mb-3 pb-2 border-bottom">1. Customer &amp; Shipping Details</h3>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="small fw-semibold mb-1">Full Name *</label>
                      <input type="text" required className="stryde-input" value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} placeholder="Marcus Vance" />
                    </div>
                    <div className="col-md-6">
                      <label className="small fw-semibold mb-1">Email Address *</label>
                      <input type="email" required className="stryde-input" value={form.customerEmail} onChange={(e) => setForm({ ...form, customerEmail: e.target.value })} placeholder="marcus@example.com" />
                    </div>
                    <div className="col-md-6">
                      <label className="small fw-semibold mb-1">Phone Number *</label>
                      <input type="tel" required className="stryde-input" value={form.customerPhone} onChange={(e) => setForm({ ...form, customerPhone: e.target.value })} placeholder="+44 7700 900123" />
                    </div>
                    <div className="col-md-6">
                      <label className="small fw-semibold mb-1">City *</label>
                      <input type="text" required className="stryde-input" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="London" />
                    </div>
                    <div className="col-md-8">
                      <label className="small fw-semibold mb-1">Shipping Address *</label>
                      <input type="text" required className="stryde-input" value={form.shippingAddress} onChange={(e) => setForm({ ...form, shippingAddress: e.target.value })} placeholder="18 Redchurch Street, Apt 4" />
                    </div>
                    <div className="col-md-4">
                      <label className="small fw-semibold mb-1">Postal Code *</label>
                      <input type="text" required className="stryde-input" value={form.postalCode} onChange={(e) => setForm({ ...form, postalCode: e.target.value })} placeholder="E2 7DP" />
                    </div>
                    <div className="col-12">
                      <label className="small fw-semibold mb-1">Delivery Notes (Optional)</label>
                      <textarea rows={2} className="stryde-textarea" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Gate code or delivery preference..." />
                    </div>
                  </div>
                </div>

                <div className="bg-white border p-4">
                  <h3 className="h6 fw-bold text-uppercase mb-3 pb-2 border-bottom">2. Payment Method</h3>
                  <div className="p-3 border border-dark d-flex align-items-center justify-content-between bg-off-white">
                    <div className="d-flex align-items-center gap-3">
                      <Banknote size={22} />
                      <div>
                        <div className="fw-bold small text-uppercase">Cash on Delivery (Demo Checkout)</div>
                        <div className="small text-graphite">Pay upon arrival. Order saves to SQLite and deducts live UK size stock.</div>
                      </div>
                    </div>
                    <input type="radio" checked readOnly />
                  </div>
                </div>
              </div>

              <div className="col-lg-5">
                <div className="bg-white border p-4 position-sticky" style={{ top: 96 }}>
                  <h3 className="h6 fw-bold text-uppercase mb-3 pb-2 border-bottom">Order Summary ({summary.itemCount} pairs)</h3>
                  <div className="d-flex flex-column gap-3 mb-4" style={{ maxHeight: 280, overflowY: 'auto' }}>
                    {items.map((item) => (
                      <div key={item.key} className="d-flex gap-3 align-items-center">
                        <img src={item.image} alt={item.name} style={{ width: 60, height: 60, objectFit: 'cover' }} />
                        <div className="flex-grow-1 min-w-0">
                          <div className="small fw-bold text-truncate">{item.name}</div>
                          <div className="small text-graphite">UK {item.sizeUk} · {item.color} · ×{item.quantity}</div>
                        </div>
                        <span className="small fw-bold">{formatMoney(item.unitPrice * item.quantity)}</span>
                      </div>
                    ))}
                  </div>

                  <div className="border-top pt-3 small d-flex flex-column gap-2 mb-4">
                    <div className="d-flex justify-content-between"><span className="text-graphite">Subtotal</span><span>{formatMoney(summary.subtotal)}</span></div>
                    {summary.discount > 0 && (
                      <div className="d-flex justify-content-between text-success"><span>Savings</span><span>-{formatMoney(summary.discount)}</span></div>
                    )}
                    <div className="d-flex justify-content-between"><span className="text-graphite">Shipping</span><span>{summary.shipping === 0 ? 'FREE' : formatMoney(summary.shipping)}</span></div>
                    <div className="d-flex justify-content-between fw-bold border-top pt-2 mt-1 h5 mb-0">
                      <span>Grand Total</span><span>{formatMoney(summary.grandTotal)}</span>
                    </div>
                  </div>

                  <button type="submit" className="btn-stryde btn-lime w-100" disabled={submitting}>
                    {submitting ? 'Placing Order...' : `Place Order · ${formatMoney(summary.grandTotal)}`}
                  </button>

                  <div className="d-flex justify-content-center gap-4 mt-3 small text-graphite">
                    <span className="d-inline-flex align-items-center gap-1"><ShieldCheck size={14} /> Verified Stock</span>
                    <span className="d-inline-flex align-items-center gap-1"><Truck size={14} /> Fast Dispatch</span>
                  </div>
                </div>
              </div>
            </div>
          </form>
        </div>
      </section>
    </StorefrontLayout>
  );
}
