import React, { useState, useEffect } from 'react';
import { X, ShoppingBag, Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatMoney } from '../api/client';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

export default function QuickAddModal({ product, onClose }) {
  const { addItem } = useCart();
  const toast = useToast();
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');

  useEffect(() => {
    if (product) {
      setSelectedColor(product.colors?.[0]?.name || 'Core Black');
      const firstAvail = (product.variants || []).find((v) => v.stockQty > 0);
      setSelectedSize(firstAvail ? firstAvail.sizeUk : '');
    }
  }, [product]);

  if (!product) return null;

  const activeVariant = (product.variants || []).find((v) => v.sizeUk === selectedSize);
  const canAdd = Boolean(activeVariant && activeVariant.stockQty > 0);

  const handleAdd = () => {
    if (!canAdd) return;
    addItem({
      product,
      sizeUk: selectedSize,
      color: selectedColor,
      quantity: 1,
      maxStock: activeVariant.stockQty,
    });
    toast.success(`Added ${product.name} (UK ${selectedSize}) to bag`);
    onClose();
  };

  return (
    <div className="modal-backdrop-stryde" onClick={onClose}>
      <div className="modal-card-stryde" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="nav-icon-btn position-absolute"
          style={{ top: 14, right: 14, zIndex: 5, background: '#fff' }}
          onClick={onClose}
          aria-label="Close quick add"
        >
          <X size={18} />
        </button>

        <div className="row g-0">
          <div className="col-md-6 bg-white">
            <img
              src={product.primaryImage || product.images?.[0]?.url || '/images/hero-sneaker.jpg'}
              alt={product.name}
              style={{ width: '100%', height: '100%', minHeight: 320, objectFit: 'cover' }}
            />
          </div>
          <div className="col-md-6 p-4 d-flex flex-column justify-content-between">
            <div>
              <div className="section-eyebrow mb-1">{product.brand} · {product.categoryName}</div>
              <h3 className="h4 fw-bold mb-2">{product.name}</h3>
              <div className="d-flex align-items-baseline gap-2 mb-3">
                <span className="h5 fw-bold mb-0">{formatMoney(product.effectivePrice)}</span>
                {product.isOnSale && (
                  <span className="text-graphite text-decoration-line-through small">{formatMoney(product.regularPrice)}</span>
                )}
              </div>

              {(product.colors || []).length > 0 && (
                <div className="mb-3">
                  <div className="small fw-semibold text-uppercase mb-2">Color: <span className="text-graphite">{selectedColor}</span></div>
                  <div className="d-flex gap-2">
                    {product.colors.map((c) => (
                      <button
                        key={c.name}
                        type="button"
                        onClick={() => setSelectedColor(c.name)}
                        title={c.name}
                        style={{
                          width: 30,
                          height: 30,
                          borderRadius: '50%',
                          background: c.hex,
                          border: selectedColor === c.name ? '2.5px solid #111' : '1px solid #bbb',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        {selectedColor === c.name && <Check size={12} color={c.hex.toLowerCase() === '#ffffff' || c.hex.toLowerCase() === '#f5f3ee' || c.hex.toLowerCase() === '#d9ff43' ? '#111' : '#fff'} />}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="mb-4">
                <div className="d-flex justify-content-between small fw-semibold text-uppercase mb-2">
                  <span>Select UK Size</span>
                  {activeVariant && (
                    <span className={activeVariant.stockQty <= 3 ? 'text-danger' : 'text-success'}>
                      {activeVariant.stockQty} pairs in stock
                    </span>
                  )}
                </div>
                <div className="size-grid">
                  {(product.variants || []).map((v) => (
                    <button
                      key={v.sizeUk}
                      type="button"
                      disabled={v.stockQty <= 0}
                      className={`size-pill ${selectedSize === v.sizeUk ? 'active' : ''}`}
                      onClick={() => setSelectedSize(v.sizeUk)}
                    >
                      UK {v.sizeUk}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="d-flex flex-column gap-2">
              <button type="button" className="btn-stryde btn-lime w-100" disabled={!canAdd} onClick={handleAdd}>
                <ShoppingBag size={16} /> {canAdd ? 'Add to Bag' : 'Size Unavailable'}
              </button>
              <Link to={`/product/${product.slug}`} onClick={onClose} className="btn-stryde btn-outline-dark w-100 btn-sm-stryde">
                View Full Details
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
