import React from 'react';
import { Link } from 'react-router-dom';
import { Plus, Minus, Trash2, ArrowRight, ShoppingBag } from 'lucide-react';
import StorefrontLayout from '../components/StorefrontLayout';
import { useCart } from '../context/CartContext';
import { formatMoney } from '../api/client';

export default function CartPage() {
  const { items, summary, updateQuantity, removeItem } = useCart();

  return (
    <StorefrontLayout>
      <section className="stryde-section">
        <div className="stryde-container">
          <div className="section-header-row">
            <div>
              <div className="section-eyebrow">Your Order</div>
              <h1 className="section-title">Shopping Bag ({summary.itemCount})</h1>
            </div>
            <Link to="/shop" className="btn-stryde btn-outline-dark btn-sm-stryde">Continue Shopping</Link>
          </div>

          {items.length === 0 ? (
            <div className="bg-white border p-5 text-center">
              <ShoppingBag size={44} className="text-graphite mb-3" />
              <h3 className="h5 fw-bold text-uppercase mb-2">Your shopping bag is empty</h3>
              <p className="text-graphite mb-4">Add your favorite sneakers, boots, or runners to get started.</p>
              <Link to="/shop" className="btn-stryde btn-lime">Shop Collection</Link>
            </div>
          ) : (
            <div className="row g-4">
              <div className="col-lg-8">
                <div className="d-flex flex-column gap-3">
                  {items.map((item) => (
                    <div key={item.key} className="bg-white border p-3 d-flex gap-3 align-items-center flex-wrap flex-sm-nowrap">
                      <Link to={`/product/${item.slug}`} style={{ width: 112, height: 96, flexShrink: 0, background: '#eee' }}>
                        <img src={item.image} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      </Link>
                      <div className="flex-grow-1 min-w-0">
                        <div className="small text-graphite text-uppercase">{item.brand}</div>
                        <Link to={`/product/${item.slug}`} className="h6 fw-bold mb-1 d-block">{item.name}</Link>
                        <div className="small text-graphite">UK {item.sizeUk} · {item.color}</div>
                      </div>
                      <div className="d-flex align-items-center gap-3">
                        <div className="d-inline-flex align-items-center border">
                          <button type="button" className="btn btn-sm px-2 border-0" onClick={() => updateQuantity(item.key, item.quantity - 1)} aria-label="Decrease">
                            <Minus size={14} />
                          </button>
                          <span className="px-3 fw-bold small">{item.quantity}</span>
                          <button
                            type="button"
                            className="btn btn-sm px-2 border-0"
                            onClick={() => updateQuantity(item.key, item.quantity + 1)}
                            disabled={item.quantity >= item.maxStock}
                            aria-label="Increase"
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                        <div className="text-end" style={{ minWidth: 80 }}>
                          <div className="fw-bold">{formatMoney(item.unitPrice * item.quantity)}</div>
                          <div className="small text-graphite">{formatMoney(item.unitPrice)} ea</div>
                        </div>
                        <button type="button" className="btn btn-sm btn-link text-danger p-1" onClick={() => removeItem(item.key)} aria-label="Remove item">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="col-lg-4">
                <div className="bg-white border p-4 position-sticky" style={{ top: 96 }}>
                  <h3 className="h6 fw-bold text-uppercase mb-3 pb-2 border-bottom" style={{ fontFamily: 'var(--font-heading)', letterSpacing: '0.12em' }}>
                    Order Summary
                  </h3>
                  <div className="d-flex justify-content-between small mb-2">
                    <span className="text-graphite">Subtotal</span>
                    <span className="fw-semibold">{formatMoney(summary.subtotal)}</span>
                  </div>
                  {summary.discount > 0 && (
                    <div className="d-flex justify-content-between small mb-2 text-success">
                      <span>Discount</span>
                      <span className="fw-semibold">-{formatMoney(summary.discount)}</span>
                    </div>
                  )}
                  <div className="d-flex justify-content-between small mb-3">
                    <span className="text-graphite">Shipping</span>
                    <span className="fw-semibold">{summary.shipping === 0 ? 'FREE' : formatMoney(summary.shipping)}</span>
                  </div>
                  <div className="d-flex justify-content-between fw-bold border-top pt-3 mb-4">
                    <span>Grand Total</span>
                    <span className="h4 fw-bold mb-0">{formatMoney(summary.grandTotal)}</span>
                  </div>
                  <Link to="/checkout" className="btn-stryde btn-lime w-100">
                    Proceed to Checkout <ArrowRight size={16} />
                  </Link>
                  {summary.subtotal < 150 && (
                    <div className="small text-graphite text-center mt-3">
                      Add {formatMoney(150 - summary.subtotal)} more for free express shipping.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </StorefrontLayout>
  );
}
