import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ArrowRight } from 'lucide-react';
import StorefrontLayout from '../components/StorefrontLayout';
import ProductCard from '../components/ProductCard';
import { useWishlist } from '../context/WishlistContext';

export default function WishlistPage() {
  const { items } = useWishlist();

  return (
    <StorefrontLayout>
      {({ onQuickAdd }) => (
        <section className="stryde-section">
          <div className="stryde-container">
            <div className="section-header-row">
              <div>
                <div className="section-eyebrow">Saved Rotation</div>
                <h1 className="section-title">Your Wishlist ({items.length})</h1>
              </div>
              <Link to="/shop" className="btn-stryde btn-outline-dark btn-sm-stryde">
                Continue Shopping <ArrowRight size={15} />
              </Link>
            </div>

            {items.length === 0 ? (
              <div className="text-center py-5 bg-white border">
                <Heart size={42} className="text-graphite mb-3" />
                <h3 className="h5 fw-bold text-uppercase">Nothing saved yet</h3>
                <p className="text-graphite mb-4">Tap the heart icon on any silhouette to save it here.</p>
                <Link to="/shop" className="btn-stryde btn-lime">Explore Collection</Link>
              </div>
            ) : (
              <div className="product-grid">
                {items.map((p) => <ProductCard key={p.id} product={p} onQuickAdd={onQuickAdd} />)}
              </div>
            )}
          </div>
        </section>
      )}
    </StorefrontLayout>
  );
}
