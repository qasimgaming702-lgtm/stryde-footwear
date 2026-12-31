import React from 'react';
import { Link } from 'react-router-dom';
import { X, Plus, Minus, Trash2, ArrowRight, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatMoney } from '../api/client';

export default function CartDrawer() {
  const { items, summary, isDrawerOpen, closeDrawer, updateQuantity, removeItem } = useCart();

  if (!isDrawerOpen) return null;

  return (
    <div className="drawer-backdrop" onClick={closeDrawer}>
      <aside className="cart-drawer" onClick={(e) => e.stopPropagation()} aria-label="Shopping Bag">
        <div className="cart-drawer-header">
          <div className="d-flex align-items-center gap-2">
            <ShoppingBag size={18} />
            <span className="fw-bold text-uppercase" style={{ fontFamily: 'var(--font-heading)', letterSpacing: '0.1em' }}>
              Your Bag ({summary.itemCount})
            </span>
          </div>
          <button type="button" className="btn btn-sm btn-link text-dark p-0" onClick={closeDrawer} aria-label="Close bag">
            <X size={22} />
          </button>
        </div>

        <div className="cart-drawer-body">
          {items.length === 0 ? (
            <div className="text-center py-5">
              <ShoppingBag size={42} className="text-graphite mb-3" />
              <h4 className="h6 fw-bold text-uppercase">Your bag is empty</h4>
              <p className="small text-graphite mb-4">Explore our newest drops and engineered silhouettes.</p>
              <Link to="/shop" className="btn-stryde btn-dark btn-sm-stryde" onClick={closeDrawer}>
                Shop Collection
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.key} className="d-flex gap-3 bg-white p-2 border">
                <Link to={`/product/${item.slug}`} onClick={closeDrawer} style={{ width: 82, height: 82, flexShrink: 0, background: '#eee' }}>
                  <img src={item.image} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </Link>
                <div className="flex-grow-1 min-w-0">
                  <div className="d-flex justify-content-between gap-2">
                    <Link to={`/product/${item.slug}`} onClick={closeDrawer} className="fw-bold small text-truncate">
                      {item.name}
                    </Link>
                    <button type="button" className="btn btn-sm p-0 text-secondary border-0" onClick={() => removeItem(item.key)} aria-label="Remove item">
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <div className="small text-graphite mb-2">UK {item.sizeUk} · {item.color}</div>
                  <div className="d-flex justify-content-between align-items-center">
                    <div className="d-inline-flex align-items-center border">
                      <button type="button" className="btn btn-sm px-2 py-0 border-0" onClick={() => updateQuantity(item.key, item.quantity - 1)} aria-label="Decrease quantity">
                        <Minus size={12} />
                      </button>
                      <span className="px-2 small fw-bold">{item.quantity}</span>
                      <button
                        type="button"
                        className="btn btn-sm px-2 py-0 border-0"
                        onClick={() => updateQuantity(item.key, item.quantity + 1)}
                        disabled={item.quantity >= item.maxStock}
                        aria-label="Increase quantity"
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                    <span className="fw-bold small">{formatMoney(item.unitPrice * item.quantity)}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="cart-drawer-footer">
            <div className="d-flex justify-content-between small mb-1">
              <span className="text-graphite">Subtotal</span>
              <span className="fw-semibold">{formatMoney(summary.subtotal)}</span>
            </div>
            {summary.discount > 0 && (
              <div className="d-flex justify-content-between small mb-1 text-success">
                <span>Discount Savings</span>
                <span className="fw-semibold">-{formatMoney(summary.discount)}</span>
              </div>
            )}
            <div className="d-flex justify-content-between small mb-2">
              <span className="text-graphite">Shipping</span>
              <span className="fw-semibold">{summary.shipping === 0 ? 'FREE' : formatMoney(summary.shipping)}</span>
            </div>
            <div className="d-flex justify-content-between fw-bold border-top pt-2 mb-3">
              <span>Grand Total</span>
              <span className="h5 fw-bold mb-0">{formatMoney(summary.grandTotal)}</span>
            </div>
            <div className="d-grid gap-2">
              <Link to="/checkout" className="btn-stryde btn-lime" onClick={closeDrawer}>
                Proceed to Checkout <ArrowRight size={15} />
              </Link>
              <Link to="/cart" className="btn-stryde btn-outline-dark btn-sm-stryde" onClick={closeDrawer}>
                View Full Bag
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
