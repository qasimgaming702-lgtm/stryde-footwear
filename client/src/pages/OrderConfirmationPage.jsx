import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle2, ArrowRight, Package } from 'lucide-react';
import StorefrontLayout from '../components/StorefrontLayout';
import { api, formatMoney } from '../api/client';

export default function OrderConfirmationPage() {
  const { orderNumber } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/orders/${orderNumber}`)
      .then((d) => setOrder(d.order))
      .catch(() => setOrder(null))
      .finally(() => setLoading(false));
  }, [orderNumber]);

  return (
    <StorefrontLayout>
      <section className="stryde-section">
        <div className="stryde-container" style={{ maxWidth: 820 }}>
          {loading ? (
            <div className="skeleton" style={{ height: 340 }} />
          ) : !order ? (
            <div className="bg-white border p-5 text-center">
              <h1 className="h4 fw-bold mb-3">Order Not Found</h1>
              <Link to="/shop" className="btn-stryde btn-dark">Back to Shop</Link>
            </div>
          ) : (
            <div className="bg-white border p-4 p-md-5">
              <div className="text-center mb-4 pb-4 border-bottom">
                <CheckCircle2 size={48} className="text-success mb-2" />
                <div className="section-eyebrow justify-content-center">Order Confirmed</div>
                <h1 className="section-title mb-2">Thank You, {order.customerName.split(' ')[0]}!</h1>
                <p className="text-graphite mb-3">Your Cash on Delivery order has been saved and inventory has been updated.</p>
                <div className="d-inline-flex align-items-center gap-2 bg-charcoal text-lime px-4 py-2 fw-bold" style={{ fontFamily: 'var(--font-heading)', letterSpacing: '0.1em' }}>
                  <Package size={16} /> ORDER ID: {order.orderNumber}
                </div>
              </div>

              <div className="row g-4 mb-4 small">
                <div className="col-sm-6">
                  <div className="fw-bold text-uppercase mb-1">Shipping To</div>
                  <div>{order.customerName}</div>
                  <div className="text-graphite">{order.shippingAddress}</div>
                  <div className="text-graphite">{order.city}, {order.postalCode}</div>
                  <div className="text-graphite">{order.customerPhone}</div>
                </div>
                <div className="col-sm-6">
                  <div className="fw-bold text-uppercase mb-1">Payment &amp; Status</div>
                  <div>Method: <strong>{order.paymentMethod}</strong></div>
                  <div>Status: <span className="stryde-badge badge-new ms-1">{order.status}</span></div>
                  <div className="text-graphite mt-1">Email: {order.customerEmail}</div>
                </div>
              </div>

              <div className="border-top pt-3 mb-4">
                {order.items.map((i) => (
                  <div key={i.id} className="d-flex justify-content-between align-items-center py-2 border-bottom">
                    <div className="d-flex align-items-center gap-3">
                      <img src={i.productImage} alt={i.productName} style={{ width: 52, height: 52, objectFit: 'cover' }} />
                      <div>
                        <div className="fw-bold small">{i.productName}</div>
                        <div className="small text-graphite">UK {i.sizeUk} · {i.color} · Qty {i.quantity}</div>
                      </div>
                    </div>
                    <span className="fw-bold small">{formatMoney(i.lineTotal)}</span>
                  </div>
                ))}
              </div>

              <div className="d-flex justify-content-between fw-bold h5 mb-4">
                <span>Grand Total</span>
                <span>{formatMoney(order.grandTotal)}</span>
              </div>

              <div className="d-flex flex-wrap gap-3 justify-content-center">
                <Link to="/shop" className="btn-stryde btn-lime">Continue Shopping <ArrowRight size={15} /></Link>
                <Link to="/" className="btn-stryde btn-outline-dark">Back to Homepage</Link>
              </div>
            </div>
          )}
        </div>
      </section>
    </StorefrontLayout>
  );
}
