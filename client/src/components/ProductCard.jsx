import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Star } from 'lucide-react';
import { formatMoney } from '../api/client';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';

export default function ProductCard({ product, onQuickAdd, viewMode = 'grid' }) {
  const { has, toggle } = useWishlist();
  const toast = useToast();
  const wished = has(product.id);
  const primaryImg = product.primaryImage || product.images?.[0]?.url || '/images/hero-sneaker.jpg';
  const altImg = product.images?.[1]?.url || null;
  const availableSizes = (product.variants || []).filter((v) => v.stockQty > 0).map((v) => v.sizeUk);
  const isOutOfStock = product.totalStock === 0;

  const handleWish = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggle(product);
    toast.info(wished ? `Removed ${product.name} from wishlist` : `Saved ${product.name} to wishlist`);
  };

  const handleQuickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (onQuickAdd) onQuickAdd(product);
  };

  return (
    <article className={`product-card ${viewMode === 'list' ? 'product-card-list' : ''}`}>
      <Link to={`/product/${product.slug}`} className="product-card-media">
        <div className="product-badges">
          {product.isNewDrop && <span className="stryde-badge badge-new">New</span>}
          {product.isOnSale && <span className="stryde-badge badge-sale">-{product.discountPercent}%</span>}
          {product.isLimitedEdition && !product.isNewDrop && <span className="stryde-badge badge-limited">Limited</span>}
          {isOutOfStock && <span className="stryde-badge bg-danger text-white">Sold Out</span>}
        </div>

        <button
          type="button"
          className={`product-wish-btn ${wished ? 'active' : ''}`}
          onClick={handleWish}
          aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <Heart size={16} fill={wished ? 'currentColor' : 'none'} />
        </button>

        <img src={primaryImg} alt={product.name} className="product-card-img primary" loading="lazy" />
        {altImg && <img src={altImg} alt={`${product.name} alternate view`} className="product-card-img hover-alt" loading="lazy" />}

        {!isOutOfStock && (
          <button type="button" className="product-quick-add" onClick={handleQuickAdd}>
            <ShoppingBag size={14} /> Quick Add
          </button>
        )}
      </Link>

      <div className="product-card-body">
        <div className="product-meta-top">
          <span>{product.brand}</span>
          <span className="product-rating">
            <Star size={12} fill="#111111" stroke="#111111" /> {Number(product.rating).toFixed(1)}
          </span>
        </div>

        <Link to={`/product/${product.slug}`}>
          <h3 className="product-card-title">{product.name}</h3>
        </Link>
        <div className="product-card-cat">{product.categoryName}</div>

        {viewMode === 'list' && (
          <p className="small text-graphite mb-2 mt-2" style={{ maxWidth: 540 }}>
            {product.description?.slice(0, 145)}...
          </p>
        )}

        <div className="product-card-swatches">
          {(product.colors || []).slice(0, 4).map((c) => (
            <span key={c.name} className="swatch-dot" style={{ backgroundColor: c.hex }} title={c.name} />
          ))}
        </div>

        <div className="product-sizes-mini">
          UK: {availableSizes.length ? availableSizes.join(' · ') : 'Out of stock'}
        </div>

        <div className="product-price-row">
          <span className="price-current">{formatMoney(product.effectivePrice)}</span>
          {product.isOnSale && <span className="price-compare">{formatMoney(product.regularPrice)}</span>}
        </div>
      </div>
    </article>
  );
}
