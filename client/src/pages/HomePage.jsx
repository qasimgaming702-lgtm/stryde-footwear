import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Star, ShieldCheck, Truck, Zap, Layers } from 'lucide-react';
import { api } from '../api/client';
import StorefrontLayout from '../components/StorefrontLayout';
import ProductCard from '../components/ProductCard';
import { useToast } from '../context/ToastContext';

export default function HomePage() {
  const [newDrops, setNewDrops] = useState([]);
  const [trending, setTrending] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [limitedProducts, setLimitedProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const toast = useToast();

  useEffect(() => {
    Promise.all([
      api.get('/products?newDrop=true&limit=4'),
      api.get('/products?trending=true&limit=4'),
      api.get('/products?bestSeller=true&limit=4'),
      api.get('/products?limitedEdition=true&limit=4'),
      api.get('/categories'),
      api.get('/reviews?featured=true'),
    ])
      .then(([drops, trend, best, lim, cats, revs]) => {
        setNewDrops(drops.products || []);
        setTrending(trend.products || []);
        setBestSellers(best.products || []);
        setLimitedProducts(lim.products || []);
        setCategories(cats.categories || []);
        setReviews((revs.reviews || []).slice(0, 6));
      })
      .catch((err) => console.error('Failed to load homepage data:', err))
      .finally(() => setLoading(false));
  }, []);

  const handleNewsletter = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const res = await api.post('/newsletter', { email });
      toast.success(res.message || 'Subscribed to STRYDE Drops!');
      setEmail('');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <StorefrontLayout darkNav>
      {({ onQuickAdd }) => (
        <>
          {/* HERO */}
          <section className="stryde-hero">
            <img src="/images/hero-sneaker.jpg" alt="STRYDE Futuristic Carbon Running Sneaker" className="stryde-hero-bg" />
            <div className="stryde-hero-scrim" />
            <div className="stryde-container position-relative" style={{ zIndex: 2, paddingBottom: 80 }}>
              <div className="stryde-hero-content">
                <div className="hero-eyebrow">Season 04 · Carbon Lab Architecture</div>
                <h1 className="hero-headline">
                  MOVE<br />
                  BEYOND<br />
                  <span className="text-lime">ORDINARY.</span>
                </h1>
                <p className="hero-sub">
                  Precision-engineered silhouettes built at the intersection of luxury minimalism, carbon velocity, and international street culture.
                </p>
                <div className="d-flex flex-wrap gap-3">
                  <Link to="/shop" className="btn-stryde btn-lime">
                    Shop Collection <ArrowRight size={16} />
                  </Link>
                  <Link to="/shop?newDrop=true" className="btn-stryde btn-outline-light">
                    Explore New Drops
                  </Link>
                </div>
              </div>
            </div>

            <div className="hero-meta-strip">
              <div className="stryde-container hero-meta-grid">
                <div className="hero-meta-item">Catalog<strong>96+ Silhouettes</strong></div>
                <div className="hero-meta-item">Categories<strong>11 Footwear Lines</strong></div>
                <div className="hero-meta-item">Express Shipping<strong>Free Over $150</strong></div>
                <div className="hero-meta-item">Sizing<strong>True UK Inventory</strong></div>
              </div>
            </div>
          </section>

          {/* MARQUEE */}
          <div className="stryde-marquee" aria-hidden="true">
            <div className="stryde-marquee-track">
              {Array.from({ length: 8 }).map((_, i) => (
                <span key={i}>MOVE BEYOND ORDINARY &nbsp;✦&nbsp; STRYDE LAB 2026 &nbsp;✦&nbsp; CARBON PRO SERIES</span>
              ))}
            </div>
          </div>

          {/* NEW DROPS */}
          <section className="stryde-section bg-off-white">
            <div className="stryde-container">
              <div className="section-header-row">
                <div>
                  <div className="section-eyebrow">01 / Just Landed</div>
                  <h2 className="section-title">New Drops</h2>
                </div>
                <Link to="/shop?newDrop=true" className="btn-stryde btn-outline-dark btn-sm-stryde">
                  View All Drops <ArrowUpRight size={15} />
                </Link>
              </div>
              <div className="product-grid">
                {loading
                  ? Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton" style={{ height: 360 }} />)
                  : newDrops.map((p) => <ProductCard key={p.id} product={p} onQuickAdd={onQuickAdd} />)}
              </div>
            </div>
          </section>

          {/* SHOP BY CATEGORY */}
          <section className="stryde-section bg-charcoal">
            <div className="stryde-container">
              <div className="section-header-row">
                <div>
                  <div className="section-eyebrow">02 / Architectural Lines</div>
                  <h2 className="section-title text-white">Shop By Category</h2>
                </div>
                <Link to="/shop" className="btn-stryde btn-outline-light btn-sm-stryde">
                  All 11 Categories <ArrowUpRight size={15} />
                </Link>
              </div>
              <div className="category-grid">
                {categories.map((cat, idx) => (
                  <Link
                    key={cat.id}
                    to={`/shop?category=${cat.slug}`}
                    className={`category-tile ${idx === 0 || idx === 7 ? 'span-2' : ''}`}
                  >
                    <img src={cat.imageUrl || '/images/hero-sneaker.jpg'} alt={cat.name} loading="lazy" />
                    <div className="category-tile-overlay">
                      <div>
                        <span className="category-tile-count">{cat.productCount} Pairs</span>
                        <h3 className="category-tile-title">{cat.name}</h3>
                      </div>
                      <ArrowUpRight size={20} color="#D9FF43" />
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>

          {/* TRENDING SNEAKERS */}
          <section className="stryde-section bg-off-white">
            <div className="stryde-container">
              <div className="section-header-row">
                <div>
                  <div className="section-eyebrow">03 / High Rotation</div>
                  <h2 className="section-title">Trending Sneakers</h2>
                </div>
                <Link to="/shop?trending=true" className="btn-stryde btn-outline-dark btn-sm-stryde">
                  Shop Trending <ArrowUpRight size={15} />
                </Link>
              </div>
              <div className="product-grid">
                {loading
                  ? Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton" style={{ height: 360 }} />)
                  : trending.map((p) => <ProductCard key={p.id} product={p} onQuickAdd={onQuickAdd} />)}
              </div>
            </div>
          </section>

          {/* LIMITED EDITION SPOTLIGHT */}
          <section className="stryde-section pt-0 bg-off-white">
            <div className="stryde-container">
              <div className="spotlight-grid">
                <div className="spotlight-media">
                  <img src="/images/limited-edition.jpg" alt="STRYDE Limited Edition Carbon Drop" />
                </div>
                <div className="spotlight-body">
                  <div className="section-eyebrow text-lime mb-0">04 / Vault Release · Numbered Pairs</div>
                  <h2 className="section-title text-white" style={{ fontSize: 'clamp(2rem, 4vw, 3.4rem)' }}>
                    Limited Edition<br />Zero-Gravity Lab
                  </h2>
                  <p style={{ color: 'rgba(255,255,255,0.72)', lineHeight: 1.7, maxWidth: 460 }}>
                    Small-batch silhouettes sculpted from off-white technical leather, ballistic matte mesh, and translucent electric lime air cushioning. Once archived, never restocked.
                  </p>
                  <div className="d-flex flex-wrap gap-3 pt-2">
                    <Link to="/shop?limitedEdition=true" className="btn-stryde btn-lime">
                      Shop Limited Vault <ArrowRight size={16} />
                    </Link>
                  </div>
                </div>
              </div>

              {limitedProducts.length > 0 && (
                <div className="product-grid mt-4">
                  {limitedProducts.map((p) => <ProductCard key={p.id} product={p} onQuickAdd={onQuickAdd} />)}
                </div>
              )}
            </div>
          </section>

          {/* FEATURED SPORTS COLLECTIONS */}
          <section className="stryde-section bg-white border-top border-bottom">
            <div className="stryde-container">
              <div className="section-header-row">
                <div>
                  <div className="section-eyebrow">05 / Performance Divisions</div>
                  <h2 className="section-title">Featured Sports Collections</h2>
                </div>
              </div>
              <div className="sports-grid">
                {[
                  {
                    title: 'Carbon Running',
                    tag: 'Velocity Division',
                    desc: 'Nitrogen-infused bounce and featherweight carbon propulsion.',
                    to: '/shop?category=running-shoes',
                    img: categories.find((c) => c.slug === 'running-shoes')?.imageUrl || '/images/editorial-campaign.jpg',
                  },
                  {
                    title: 'Court Ops Basketball',
                    tag: 'Elevation Series',
                    desc: 'Multi-directional grip and high-impact ankle containment.',
                    to: '/shop?category=basketball-shoes',
                    img: categories.find((c) => c.slug === 'basketball-shoes')?.imageUrl || '/images/hero-sneaker.jpg',
                  },
                  {
                    title: 'Pitch Control Football',
                    tag: 'Strike Engineering',
                    desc: 'Precision-knit strike zones and bladed speed traction.',
                    to: '/shop?category=football-boots',
                    img: categories.find((c) => c.slug === 'football-boots')?.imageUrl || '/images/limited-edition.jpg',
                  },
                ].map((col) => (
                  <Link key={col.title} to={col.to} className="sports-card">
                    <img src={col.img} alt={col.title} loading="lazy" />
                    <div className="sports-card-body">
                      <span className="category-tile-count">{col.tag}</span>
                      <h3 className="h3 font-display text-uppercase text-white mt-1 mb-2">{col.title}</h3>
                      <p className="small text-white-50 mb-3">{col.desc}</p>
                      <span className="small fw-bold text-lime text-uppercase d-inline-flex align-items-center gap-1">
                        Explore Division <ArrowRight size={14} />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>

          {/* BEST SELLERS */}
          <section className="stryde-section bg-off-white">
            <div className="stryde-container">
              <div className="section-header-row">
                <div>
                  <div className="section-eyebrow">06 / Proven Icons</div>
                  <h2 className="section-title">Best Sellers</h2>
                </div>
                <Link to="/shop?bestSeller=true" className="btn-stryde btn-outline-dark btn-sm-stryde">
                  View Best Sellers <ArrowUpRight size={15} />
                </Link>
              </div>
              <div className="product-grid">
                {loading
                  ? Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton" style={{ height: 360 }} />)
                  : bestSellers.map((p) => <ProductCard key={p.id} product={p} onQuickAdd={onQuickAdd} />)}
              </div>
            </div>
          </section>

          {/* BRAND STORY */}
          <section className="stryde-section bg-white border-top">
            <div className="stryde-container">
              <div className="row g-5 align-items-center">
                <div className="col-lg-6">
                  <div className="position-relative">
                    <img src="/images/editorial-campaign.jpg" alt="STRYDE Design Studio Campaign" style={{ width: '100%', objectFit: 'cover' }} />
                  </div>
                </div>
                <div className="col-lg-6">
                  <div className="section-eyebrow">07 / Brand Philosophy</div>
                  <h2 className="section-title mb-4">Engineered For Form.<br />Built For Motion.</h2>
                  <p className="text-graphite mb-4" style={{ lineHeight: 1.75 }}>
                    STRYDE began with a single premise: technical footwear shouldn’t force a choice between sculptural minimalism and elite athletic response. Every midsole geometry, knit zone, and stitch line is prototyped to elevate everyday movement.
                  </p>
                  <div className="row g-3 mb-4">
                    {[
                      [Zap, 'Carbon Energy Return', 'Responsive dual-density foam cores.'],
                      [Layers, 'Architectural Materials', 'Ballistic mesh, suede & Italian calfskin.'],
                      [Truck, 'Express Worldwide', 'Free shipping on orders above $150.'],
                      [ShieldCheck, 'Verified Authenticity', 'Strict QC and live UK size inventory.'],
                    ].map(([Icon, title, desc]) => (
                      <div key={title} className="col-sm-6">
                        <div className="p-3 bg-off-white border h-100">
                          <Icon size={20} className="mb-2" />
                          <div className="fw-bold small text-uppercase">{title}</div>
                          <div className="small text-graphite">{desc}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <Link to="/about" className="btn-stryde btn-dark">
                    Read Our Story <ArrowRight size={15} />
                  </Link>
                </div>
              </div>
            </div>
          </section>

          {/* CUSTOMER REVIEWS */}
          <section className="stryde-section bg-off-white">
            <div className="stryde-container">
              <div className="section-header-row">
                <div>
                  <div className="section-eyebrow">08 / Community Voices</div>
                  <h2 className="section-title">Customer Reviews</h2>
                </div>
                <div className="d-flex align-items-center gap-2">
                  <Star size={18} fill="#111111" stroke="#111111" />
                  <span className="fw-bold">4.9 / 5</span>
                  <span className="text-graphite small">Average verified rating</span>
                </div>
              </div>
              <div className="reviews-grid">
                {reviews.map((rev) => (
                  <div key={rev.id} className="review-card">
                    <div className="review-stars">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} size={14} fill="#111111" stroke="#111111" />
                      ))}
                    </div>
                    <h4 className="h6 fw-bold mb-0">{rev.title}</h4>
                    <p className="small text-graphite mb-auto" style={{ lineHeight: 1.65 }}>“{rev.comment}”</p>
                    <div className="border-top pt-3 d-flex justify-content-between align-items-center">
                      <div>
                        <div className="small fw-bold">{rev.authorName}</div>
                        <div className="text-graphite" style={{ fontSize: '0.72rem' }}>{rev.authorLocation || 'Verified Buyer'}</div>
                      </div>
                      <span className="stryde-badge badge-new">Verified</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* NEWSLETTER */}
          <section className="stryde-section pt-0 bg-off-white">
            <div className="stryde-container">
              <div className="newsletter-box">
                <div>
                  <div className="section-eyebrow text-lime">Early Access · Private Drops</div>
                  <h2 className="section-title text-white mb-2">Join The Movement</h2>
                  <p className="mb-0" style={{ color: 'rgba(255,255,255,0.68)', maxWidth: 460 }}>
                    Get first notice on numbered Limited Lab releases, restocks, and private member previews.
                  </p>
                </div>
                <form className="newsletter-form" onSubmit={handleNewsletter}>
                  <input
                    type="email"
                    required
                    className="newsletter-input"
                    placeholder="Enter your email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                  <button type="submit" className="btn-stryde btn-lime" disabled={submitting}>
                    {submitting ? 'Joining...' : 'Subscribe'}
                  </button>
                </form>
              </div>
            </div>
          </section>
        </>
      )}
    </StorefrontLayout>
  );
}
