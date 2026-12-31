import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Heart, ShoppingBag, Star, Check, Truck, ShieldCheck, ArrowLeft, Plus, Minus } from 'lucide-react';
import { api, formatMoney } from '../api/client';
import StorefrontLayout from '../components/StorefrontLayout';
import ProductCard from '../components/ProductCard';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const { addItem } = useCart();
  const { has, toggle } = useWishlist();
  const toast = useToast();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);

  const [revForm, setRevForm] = useState({ authorName: '', authorLocation: '', rating: 5, title: '', comment: '' });
  const [revSubmitting, setRevSubmitting] = useState(false);

  useEffect(() => {
    setLoading(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    api.get(`/products/${slug}`)
      .then((data) => {
        setProduct(data.product);
        setRelated(data.related || []);
        setReviews(data.reviews || []);
        setActiveImage(data.product.primaryImage || data.product.images?.[0]?.url || '');
        setSelectedColor(data.product.colors?.[0]?.name || 'Core Black');
        const firstAvail = (data.product.variants || []).find((v) => v.stockQty > 0);
        setSelectedSize(firstAvail ? firstAvail.sizeUk : '');
        setQuantity(1);
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <StorefrontLayout>
        <div className="stryde-container py-5">
          <div className="row g-5">
            <div className="col-lg-7"><div className="skeleton" style={{ height: 500 }} /></div>
            <div className="col-lg-5"><div className="skeleton" style={{ height: 420 }} /></div>
          </div>
        </div>
      </StorefrontLayout>
    );
  }

  if (!product) {
    return (
      <StorefrontLayout>
        <div className="stryde-container py-5 text-center">
          <h1 className="section-title mb-3">Product Not Found</h1>
          <Link to="/shop" className="btn-stryde btn-dark">Back to Shop</Link>
        </div>
      </StorefrontLayout>
    );
  }

  const activeVariant = (product.variants || []).find((v) => v.sizeUk === selectedSize);
  const canBuy = Boolean(activeVariant && activeVariant.stockQty > 0);
  const wished = has(product.id);

  const handleAddToCart = () => {
    if (!canBuy) {
      toast.error('Please select an available UK size.');
      return;
    }
    addItem({
      product,
      sizeUk: selectedSize,
      color: selectedColor,
      quantity,
      maxStock: activeVariant.stockQty,
    });
    toast.success(`Added ${quantity} × ${product.name} (UK ${selectedSize}) to bag`);
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    setRevSubmitting(true);
    try {
      await api.post('/reviews', { ...revForm, productId: product.id });
      toast.success('Review published! Thank you for sharing.');
      setRevForm({ authorName: '', authorLocation: '', rating: 5, title: '', comment: '' });
      const refreshed = await api.get(`/products/${slug}`);
      setReviews(refreshed.reviews || []);
      setProduct(refreshed.product);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setRevSubmitting(false);
    }
  };

  return (
    <StorefrontLayout>
      {({ onQuickAdd }) => (
        <section className="stryde-section pt-4">
          <div className="stryde-container">
            <Link to="/shop" className="small text-uppercase fw-bold d-inline-flex align-items-center gap-1 mb-4 text-graphite">
              <ArrowLeft size={14} /> Back to Collection
            </Link>

            <div className="row g-5">
              {/* GALLERY */}
              <div className="col-lg-7">
                <div className="bg-white border mb-3 overflow-hidden" style={{ aspectRatio: '4 / 3.2' }}>
                  <img
                    src={activeImage || '/images/hero-sneaker.jpg'}
                    alt={product.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </div>
                {(product.images || []).length > 1 && (
                  <div className="d-flex gap-2 flex-wrap">
                    {product.images.map((img) => (
                      <button
                        key={img.id || img.url}
                        type="button"
                        onClick={() => setActiveImage(img.url)}
                        className="p-0 border bg-white"
                        style={{
                          width: 96,
                          height: 76,
                          outline: activeImage === img.url ? '2.5px solid #111111' : 'none',
                        }}
                      >
                        <img src={img.url} alt={img.alt} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* DETAILS */}
              <div className="col-lg-5">
                <div className="d-flex align-items-center gap-2 mb-2 flex-wrap">
                  <span className="stryde-badge badge-sale">{product.brand}</span>
                  <span className="small text-uppercase text-graphite fw-semibold">{product.categoryName}</span>
                  {product.isNewDrop && <span className="stryde-badge badge-new">New Drop</span>}
                  {product.isLimitedEdition && <span className="stryde-badge badge-limited">Limited</span>}
                </div>

                <h1 className="font-display fw-bold text-uppercase mb-2" style={{ fontSize: 'clamp(1.7rem, 3vw, 2.5rem)', lineHeight: 1.05 }}>
                  {product.name}
                </h1>

                <div className="d-flex align-items-center gap-3 mb-3 small">
                  <span className="d-inline-flex align-items-center gap-1 fw-bold">
                    <Star size={14} fill="#111" stroke="#111" /> {Number(product.rating).toFixed(1)}
                  </span>
                  <span className="text-graphite">{product.reviewCount} reviews</span>
                  <span className="text-graphite">SKU: {product.sku}</span>
                </div>

                <div className="d-flex align-items-baseline gap-3 mb-4 pb-3 border-bottom">
                  <span className="font-display fw-bold" style={{ fontSize: '2rem' }}>{formatMoney(product.effectivePrice)}</span>
                  {product.isOnSale && (
                    <>
                      <span className="h5 text-graphite text-decoration-line-through mb-0">{formatMoney(product.regularPrice)}</span>
                      <span className="stryde-badge badge-new">Save {product.discountPercent}%</span>
                    </>
                  )}
                </div>

                <p className="text-graphite mb-4" style={{ lineHeight: 1.7 }}>{product.description}</p>

                {/* Color Selection */}
                {(product.colors || []).length > 0 && (
                  <div className="mb-4">
                    <div className="small fw-bold text-uppercase mb-2">
                      Colorway: <span className="text-graphite">{selectedColor}</span>
                    </div>
                    <div className="d-flex gap-2 flex-wrap">
                      {product.colors.map((c) => (
                        <button
                          key={c.name}
                          type="button"
                          onClick={() => setSelectedColor(c.name)}
                          className={`d-inline-flex align-items-center gap-2 px-3 py-2 border bg-white ${selectedColor === c.name ? 'border-dark border-2' : ''}`}
                        >
                          <span className="swatch-dot" style={{ backgroundColor: c.hex }} />
                          <span className="small fw-semibold">{c.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* UK Size Selector */}
                <div className="mb-4">
                  <div className="d-flex justify-content-between small fw-bold text-uppercase mb-2">
                    <span>Select UK Size</span>
                    {activeVariant ? (
                      <span className={activeVariant.stockQty <= 3 ? 'text-danger' : 'text-success'}>
                        {activeVariant.stockQty > 0 ? `${activeVariant.stockQty} pairs available` : 'Out of stock'}
                      </span>
                    ) : (
                      <span className="text-danger">Currently Sold Out</span>
                    )}
                  </div>
                  <div className="size-grid">
                    {(product.variants || []).map((v) => (
                      <button
                        key={v.sizeUk}
                        type="button"
                        disabled={v.stockQty <= 0}
                        className={`size-pill ${selectedSize === v.sizeUk ? 'active' : ''}`}
                        onClick={() => {
                          setSelectedSize(v.sizeUk);
                          setQuantity(1);
                        }}
                      >
                        UK {v.sizeUk}
                        <span className="d-block fw-normal" style={{ fontSize: '0.62rem', opacity: 0.7 }}>
                          {v.stockQty > 0 ? `${v.stockQty} left` : 'Out'}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Quantity & Actions */}
                <div className="d-flex gap-2 mb-3 flex-wrap">
                  <div className="d-inline-flex align-items-center border bg-white" style={{ height: 50 }}>
                    <button type="button" className="btn btn-sm px-3 border-0" onClick={() => setQuantity((q) => Math.max(1, q - 1))} aria-label="Decrease quantity">
                      <Minus size={15} />
                    </button>
                    <span className="px-3 fw-bold">{quantity}</span>
                    <button
                      type="button"
                      className="btn btn-sm px-3 border-0"
                      onClick={() => setQuantity((q) => Math.min(activeVariant?.stockQty || 1, q + 1))}
                      disabled={!canBuy || quantity >= (activeVariant?.stockQty || 1)}
                      aria-label="Increase quantity"
                    >
                      <Plus size={15} />
                    </button>
                  </div>

                  <button type="button" className="btn-stryde btn-lime flex-grow-1" disabled={!canBuy} onClick={handleAddToCart}>
                    <ShoppingBag size={16} /> {canBuy ? 'Add to Bag' : 'Out of Stock'}
                  </button>

                  <button
                    type="button"
                    className={`btn-stryde ${wished ? 'btn-dark' : 'btn-outline-dark'} px-3`}
                    onClick={() => {
                      toggle(product);
                      toast.info(wished ? 'Removed from wishlist' : 'Saved to wishlist');
                    }}
                    aria-label="Toggle wishlist"
                  >
                    <Heart size={18} fill={wished ? 'currentColor' : 'none'} />
                  </button>
                </div>

                <div className="d-grid gap-2 small bg-white border p-3 mb-4">
                  <div className="d-flex align-items-center gap-2"><Truck size={16} /> Free express shipping on orders over $150</div>
                  <div className="d-flex align-items-center gap-2"><ShieldCheck size={16} /> Cash on Delivery available · Authentic guarantee</div>
                  <div className="d-flex align-items-center gap-2"><Check size={16} /> Easy 30-day size exchanges</div>
                </div>

                {/* Specifications */}
                <div className="bg-white border p-4">
                  <h3 className="h6 fw-bold text-uppercase mb-3" style={{ fontFamily: 'var(--font-heading)', letterSpacing: '0.12em' }}>
                    Technical Specifications
                  </h3>
                  <dl className="row g-2 small mb-0">
                    {Object.entries(product.specs || {}).map(([k, v]) => (
                      <React.Fragment key={k}>
                        <dt className="col-5 text-graphite text-uppercase">{k}</dt>
                        <dd className="col-7 fw-semibold mb-1">{v}</dd>
                      </React.Fragment>
                    ))}
                    <dt className="col-5 text-graphite text-uppercase">Gender</dt>
                    <dd className="col-7 fw-semibold mb-1">{product.gender}</dd>
                    <dt className="col-5 text-graphite text-uppercase">Collection</dt>
                    <dd className="col-7 fw-semibold mb-0">{product.collection}</dd>
                  </dl>
                </div>
              </div>
            </div>

            {/* CUSTOMER REVIEWS */}
            <div className="mt-5 pt-5 border-top">
              <div className="row g-5">
                <div className="col-lg-7">
                  <h2 className="section-title mb-4">Customer Reviews ({reviews.length})</h2>
                  {reviews.length === 0 ? (
                    <div className="p-4 bg-white border text-graphite">No reviews yet. Be the first to review this pair!</div>
                  ) : (
                    <div className="d-flex flex-column gap-3">
                      {reviews.map((r) => (
                        <div key={r.id} className="bg-white border p-4">
                          <div className="d-flex justify-content-between align-items-center mb-2">
                            <div className="d-flex gap-1">
                              {Array.from({ length: r.rating }).map((_, i) => <Star key={i} size={13} fill="#111" stroke="#111" />)}
                            </div>
                            <span className="small text-graphite">{new Date(r.createdAt).toLocaleDateString()}</span>
                          </div>
                          {r.title && <h4 className="h6 fw-bold mb-1">{r.title}</h4>}
                          <p className="small text-graphite mb-2">{r.comment}</p>
                          <div className="small fw-bold">{r.authorName} <span className="text-graphite fw-normal">{r.authorLocation ? `· ${r.authorLocation}` : ''}</span></div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div className="col-lg-5">
                  <div className="bg-white border p-4">
                    <h3 className="h5 fw-bold text-uppercase mb-3">Write a Review</h3>
                    <form onSubmit={handleSubmitReview} className="d-flex flex-column gap-3">
                      <input type="text" required className="stryde-input" placeholder="Your name" value={revForm.authorName} onChange={(e) => setRevForm({ ...revForm, authorName: e.target.value })} />
                      <input type="text" className="stryde-input" placeholder="City / Country (optional)" value={revForm.authorLocation} onChange={(e) => setRevForm({ ...revForm, authorLocation: e.target.value })} />
                      <select className="stryde-select" value={revForm.rating} onChange={(e) => setRevForm({ ...revForm, rating: Number(e.target.value) })}>
                        <option value={5}>5 Stars — Outstanding</option>
                        <option value={4}>4 Stars — Very Good</option>
                        <option value={3}>3 Stars — Solid</option>
                        <option value={2}>2 Stars — Fair</option>
                        <option value={1}>1 Star — Poor</option>
                      </select>
                      <input type="text" className="stryde-input" placeholder="Review headline" value={revForm.title} onChange={(e) => setRevForm({ ...revForm, title: e.target.value })} />
                      <textarea required rows={3} className="stryde-textarea" placeholder="Share fit, comfort, and styling feedback..." value={revForm.comment} onChange={(e) => setRevForm({ ...revForm, comment: e.target.value })} />
                      <button type="submit" className="btn-stryde btn-dark" disabled={revSubmitting}>
                        {revSubmitting ? 'Publishing...' : 'Submit Review'}
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            </div>

            {/* RELATED PRODUCTS */}
            {related.length > 0 && (
              <div className="mt-5 pt-5 border-top">
                <div className="section-header-row">
                  <div>
                    <div className="section-eyebrow">You May Also Like</div>
                    <h2 className="section-title">Related Silhouettes</h2>
                  </div>
                </div>
                <div className="product-grid">
                  {related.map((p) => <ProductCard key={p.id} product={p} onQuickAdd={onQuickAdd} />)}
                </div>
              </div>
            )}
          </div>
        </section>
      )}
    </StorefrontLayout>
  );
}
