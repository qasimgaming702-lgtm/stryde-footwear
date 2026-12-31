import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Search, Heart, ShoppingBag, Menu, X, ShieldCheck } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

export default function Navbar({ dark = false }) {
  const { summary, openDrawer } = useCart();
  const { count: wishCount } = useWishlist();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchTerm.trim();
    setSearchOpen(false);
    setSearchTerm('');
    navigate(q ? `/shop?search=${encodeURIComponent(q)}` : '/shop');
  };

  return (
    <>
      <div className="stryde-announcement">
        FREE EXPRESS SHIPPING ON ORDERS OVER $150 &nbsp;•&nbsp; NEW DROP: VELOCITY CARBON LAB NOW LIVE
      </div>
      <header className={`stryde-nav ${dark ? 'nav-dark' : ''}`}>
        <div className="stryde-container stryde-nav-inner">
          <Link to="/" className="stryde-logo" aria-label="STRYDE Home">
            <span>STRYDE</span>
            <span className="stryde-logo-dot" />
          </Link>

          <ul className="stryde-nav-links">
            <li><NavLink to="/" end>Home</NavLink></li>
            <li><NavLink to="/shop">Shop All</NavLink></li>
            <li><NavLink to="/shop?newDrop=true">New Drops</NavLink></li>
            <li><NavLink to="/shop?category=running-shoes">Running</NavLink></li>
            <li><NavLink to="/shop?category=lifestyle-sneakers">Lifestyle</NavLink></li>
            <li><NavLink to="/shop?limitedEdition=true">Limited</NavLink></li>
            <li><NavLink to="/about">Story</NavLink></li>
          </ul>

          <div className="stryde-nav-actions">
            <button type="button" className="nav-icon-btn" onClick={() => setSearchOpen(true)} aria-label="Search footwear">
              <Search size={18} />
            </button>
            <Link to="/wishlist" className="nav-icon-btn" aria-label="Wishlist">
              <Heart size={18} />
              {wishCount > 0 && <span className="nav-badge-count">{wishCount}</span>}
            </Link>
            <button type="button" className="nav-icon-btn" onClick={openDrawer} aria-label="Shopping cart">
              <ShoppingBag size={18} />
              {summary.itemCount > 0 && <span className="nav-badge-count">{summary.itemCount}</span>}
            </button>
            <Link to="/admin/dashboard" className="nav-icon-btn d-none d-md-inline-flex" title="Admin Panel" aria-label="Admin Panel">
              <ShieldCheck size={18} />
            </Link>
            <button type="button" className="nav-icon-btn mobile-menu-btn" onClick={() => setMobileOpen(true)} aria-label="Open menu">
              <Menu size={20} />
            </button>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div className="mobile-nav-drawer">
          <div>
            <div className="d-flex justify-content-between align-items-center mb-4">
              <span className="stryde-logo text-white">STRYDE <span className="stryde-logo-dot" /></span>
              <button type="button" className="nav-icon-btn text-white border-secondary" onClick={() => setMobileOpen(false)} aria-label="Close menu">
                <X size={20} />
              </button>
            </div>
            <nav>
              {[
                ['/', 'Home'],
                ['/shop', 'Shop All'],
                ['/shop?newDrop=true', 'New Drops'],
                ['/shop?category=running-shoes', 'Running'],
                ['/shop?category=basketball-shoes', 'Basketball'],
                ['/shop?limitedEdition=true', 'Limited Edition'],
                ['/wishlist', 'Wishlist'],
                ['/about', 'Brand Story'],
                ['/admin/dashboard', 'Admin Panel'],
              ].map(([to, label]) => (
                <Link key={to} to={to} onClick={() => setMobileOpen(false)}>{label}</Link>
              ))}
            </nav>
          </div>
          <p className="small text-secondary mb-0">MOVE BEYOND ORDINARY. © {new Date().getFullYear()} STRYDE</p>
        </div>
      )}

      {searchOpen && (
        <div className="search-overlay" onClick={() => setSearchOpen(false)}>
          <div className="search-overlay-box" onClick={(e) => e.stopPropagation()}>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <span className="section-eyebrow mb-0">Search Footwear Catalog</span>
              <button type="button" className="btn btn-sm btn-link text-dark p-0" onClick={() => setSearchOpen(false)} aria-label="Close search">
                <X size={22} />
              </button>
            </div>
            <form onSubmit={handleSearch} className="d-flex gap-2 align-items-end">
              <input
                type="text"
                autoFocus
                className="search-overlay-input"
                placeholder="Search Velocity Runner, boots, Nike..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <button type="submit" className="btn-stryde btn-lime">Search</button>
            </form>
            <div className="d-flex flex-wrap gap-2 mt-4">
              {['Velocity Runner', 'Chelsea Boot', 'Basketball', 'Slides', 'Limited', 'Formal'].map((tag) => (
                <button
                  key={tag}
                  type="button"
                  className="btn btn-sm btn-outline-dark rounded-0"
                  onClick={() => {
                    setSearchOpen(false);
                    navigate(`/shop?search=${encodeURIComponent(tag)}`);
                  }}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
