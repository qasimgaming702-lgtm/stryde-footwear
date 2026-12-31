import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="stryde-footer">
      <div className="stryde-container">
        <div className="footer-grid">
          <div>
            <Link to="/" className="stryde-logo text-white mb-3">
              <span>STRYDE</span>
              <span className="stryde-logo-dot" />
            </Link>
            <p className="mt-3 mb-4" style={{ maxWidth: 320, lineHeight: 1.65, fontSize: '0.9rem' }}>
              Architectural footwear engineered for speed, presence, and modern movement. Move beyond ordinary.
            </p>
            <Link to="/admin/login" className="btn-stryde btn-outline-light btn-sm-stryde">
              Admin Portal <ArrowUpRight size={14} />
            </Link>
          </div>

          <div>
            <div className="footer-heading">Collections</div>
            <ul className="footer-links">
              <li><Link to="/shop?newDrop=true">New Drops</Link></li>
              <li><Link to="/shop?trending=true">Trending Sneakers</Link></li>
              <li><Link to="/shop?bestSeller=true">Best Sellers</Link></li>
              <li><Link to="/shop?limitedEdition=true">Limited Edition</Link></li>
              <li><Link to="/shop?onSale=true">Archive Sale</Link></li>
            </ul>
          </div>

          <div>
            <div className="footer-heading">Categories</div>
            <ul className="footer-links">
              <li><Link to="/shop?category=lifestyle-sneakers">Lifestyle Sneakers</Link></li>
              <li><Link to="/shop?category=running-shoes">Running Shoes</Link></li>
              <li><Link to="/shop?category=basketball-shoes">Basketball Shoes</Link></li>
              <li><Link to="/shop?category=football-boots">Football Boots</Link></li>
              <li><Link to="/shop?category=boots">Boots</Link></li>
              <li><Link to="/shop?category=formal-shoes">Formal Shoes</Link></li>
            </ul>
          </div>

          <div>
            <div className="footer-heading">Brand &amp; Care</div>
            <ul className="footer-links">
              <li><Link to="/about">Our Story</Link></li>
              <li><Link to="/shop">Full Catalog (96+)</Link></li>
              <li><Link to="/cart">Shopping Bag</Link></li>
              <li><Link to="/wishlist">Saved Wishlist</Link></li>
              <li><span className="small text-secondary">concierge@stryde.com</span></li>
              <li><span className="small text-secondary">+44 20 7946 0192</span></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} STRYDE Footwear Ltd. All rights reserved.</span>
          <span className="text-lime" style={{ fontFamily: 'var(--font-heading)', letterSpacing: '0.12em' }}>
            MOVE BEYOND ORDINARY.
          </span>
        </div>
      </div>
    </footer>
  );
}
