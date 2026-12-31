import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, Grid, List, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { api, buildQuery } from '../api/client';
import StorefrontLayout from '../components/StorefrontLayout';
import ProductCard from '../components/ProductCard';

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [meta, setMeta] = useState({ categories: [], brands: [], sizes: [], genders: [], colors: [], priceRange: { min: 0, max: 350 } });
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 12, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [filters, setFilters] = useState({
    category: searchParams.get('category') || 'all',
    brand: searchParams.get('brand') || '',
    size: searchParams.get('size') || '',
    color: searchParams.get('color') || '',
    gender: searchParams.get('gender') || 'all',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    inStock: searchParams.get('inStock') || '',
    onSale: searchParams.get('onSale') || '',
    newDrop: searchParams.get('newDrop') || '',
    trending: searchParams.get('trending') || '',
    bestSeller: searchParams.get('bestSeller') || '',
    limitedEdition: searchParams.get('limitedEdition') || '',
    search: searchParams.get('search') || '',
    sort: searchParams.get('sort') || 'newest',
    page: Number(searchParams.get('page') || 1),
  });

  // Sync URL params when navigating via navbar
  useEffect(() => {
    setFilters({
      category: searchParams.get('category') || 'all',
      brand: searchParams.get('brand') || '',
      size: searchParams.get('size') || '',
      color: searchParams.get('color') || '',
      gender: searchParams.get('gender') || 'all',
      minPrice: searchParams.get('minPrice') || '',
      maxPrice: searchParams.get('maxPrice') || '',
      inStock: searchParams.get('inStock') || '',
      onSale: searchParams.get('onSale') || '',
      newDrop: searchParams.get('newDrop') || '',
      trending: searchParams.get('trending') || '',
      bestSeller: searchParams.get('bestSeller') || '',
      limitedEdition: searchParams.get('limitedEdition') || '',
      search: searchParams.get('search') || '',
      sort: searchParams.get('sort') || 'newest',
      page: Number(searchParams.get('page') || 1),
    });
  }, [searchParams]);

  useEffect(() => {
    api.get('/products/meta').then(setMeta).catch(() => {});
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const qs = buildQuery({ ...filters, limit: 12 });
      const data = await api.get(`/products${qs}`);
      setProducts(data.products || []);
      setPagination(data.pagination || { page: 1, limit: 12, total: 0, totalPages: 1 });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const updateFilter = (key, value) => {
    const next = { ...filters, [key]: value, page: key === 'page' ? value : 1 };
    const sp = new URLSearchParams();
    Object.entries(next).forEach(([k, v]) => {
      if (v !== '' && v !== 'all' && !(k === 'page' && Number(v) === 1)) {
        sp.set(k, String(v));
      }
    });
    setSearchParams(sp);
  };

  const resetFilters = () => {
    setSearchParams({});
  };

  const activeCategoryObj = meta.categories.find((c) => c.slug === filters.category);

  const FilterPanel = () => (
    <div className="filter-sidebar">
      <div className="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom">
        <span className="fw-bold text-uppercase small" style={{ fontFamily: 'var(--font-heading)', letterSpacing: '0.12em' }}>Filters</span>
        <button type="button" className="btn btn-sm btn-link text-dark p-0 small" onClick={resetFilters}>Clear All</button>
      </div>

      {/* Category */}
      <div className="filter-group">
        <div className="filter-title">Category</div>
        <select className="stryde-select" value={filters.category} onChange={(e) => updateFilter('category', e.target.value)}>
          <option value="all">All Categories</option>
          {meta.categories.map((c) => (
            <option key={c.id} value={c.slug}>{c.name} ({c.product_count})</option>
          ))}
        </select>
      </div>

      {/* Brand */}
      <div className="filter-group">
        <div className="filter-title">Brand</div>
        <select className="stryde-select" value={filters.brand} onChange={(e) => updateFilter('brand', e.target.value)}>
          <option value="">All Brands</option>
          {meta.brands.map((b) => (
            <option key={b.brand} value={b.brand}>{b.brand} ({b.count})</option>
          ))}
        </select>
      </div>

      {/* Gender */}
      <div className="filter-group">
        <div className="filter-title">Collection / Gender</div>
        <div className="d-flex flex-wrap gap-1">
          {['all', ...meta.genders].map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => updateFilter('gender', g)}
              className={`btn btn-sm rounded-0 ${filters.gender === g ? 'btn-dark' : 'btn-outline-secondary'}`}
              style={{ fontSize: '0.72rem' }}
            >
              {g === 'all' ? 'All' : g}
            </button>
          ))}
        </div>
      </div>

      {/* Price */}
      <div className="filter-group">
        <div className="filter-title">Price Range ($)</div>
        <div className="d-flex gap-2">
          <input
            type="number"
            min="0"
            placeholder="Min"
            className="stryde-input py-2"
            value={filters.minPrice}
            onChange={(e) => updateFilter('minPrice', e.target.value)}
          />
          <input
            type="number"
            min="0"
            placeholder="Max"
            className="stryde-input py-2"
            value={filters.maxPrice}
            onChange={(e) => updateFilter('maxPrice', e.target.value)}
          />
        </div>
      </div>

      {/* UK Size */}
      <div className="filter-group">
        <div className="filter-title">UK Size</div>
        <div className="d-flex flex-wrap gap-1">
          {meta.sizes.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => updateFilter('size', filters.size === s ? '' : s)}
              className={`size-pill ${filters.size === s ? 'active' : ''}`}
              style={{ minWidth: 44, padding: '6px 8px', fontSize: '0.72rem' }}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Color */}
      <div className="filter-group">
        <div className="filter-title">Color</div>
        <div className="d-flex flex-wrap gap-2">
          {meta.colors.slice(0, 14).map((c) => (
            <button
              key={c.name}
              type="button"
              title={c.name}
              onClick={() => updateFilter('color', filters.color === c.name ? '' : c.name)}
              style={{
                width: 24,
                height: 24,
                borderRadius: '50%',
                background: c.hex,
                border: filters.color === c.name ? '2.5px solid #D9FF43' : '1px solid #999',
                outline: filters.color === c.name ? '1.5px solid #111' : 'none',
              }}
            />
          ))}
        </div>
      </div>

      {/* Availability & Flags */}
      <div className="filter-group">
        <div className="filter-title">Availability &amp; Drops</div>
        <div className="d-flex flex-column gap-2 small">
          <label className="d-flex align-items-center gap-2">
            <input type="checkbox" checked={filters.inStock === 'true'} onChange={(e) => updateFilter('inStock', e.target.checked ? 'true' : '')} />
            In Stock Only
          </label>
          <label className="d-flex align-items-center gap-2">
            <input type="checkbox" checked={filters.onSale === 'true'} onChange={(e) => updateFilter('onSale', e.target.checked ? 'true' : '')} />
            On Sale
          </label>
          <label className="d-flex align-items-center gap-2">
            <input type="checkbox" checked={filters.newDrop === 'true'} onChange={(e) => updateFilter('newDrop', e.target.checked ? 'true' : '')} />
            New Drops
          </label>
          <label className="d-flex align-items-center gap-2">
            <input type="checkbox" checked={filters.limitedEdition === 'true'} onChange={(e) => updateFilter('limitedEdition', e.target.checked ? 'true' : '')} />
            Limited Edition
          </label>
        </div>
      </div>
    </div>
  );

  return (
    <StorefrontLayout>
      {({ onQuickAdd }) => (
        <section className="stryde-section pt-5">
          <div className="stryde-container">
            <div className="section-header-row mb-4">
              <div>
                <div className="section-eyebrow">
                  {activeCategoryObj ? activeCategoryObj.name : filters.limitedEdition === 'true' ? 'Vault Archive' : 'Full Footwear Catalog'}
                </div>
                <h1 className="section-title">
                  {activeCategoryObj
                    ? activeCategoryObj.name
                    : filters.newDrop === 'true'
                      ? 'New Drops'
                      : filters.bestSeller === 'true'
                        ? 'Best Sellers'
                        : filters.limitedEdition === 'true'
                          ? 'Limited Edition'
                          : 'Shop Collection'}
                </h1>
              </div>
              <div className="small text-graphite fw-semibold">{pagination.total} silhouettes found</div>
            </div>

            {/* Search / Sort / View Bar */}
            <div className="bg-white border p-3 mb-4 d-flex flex-wrap gap-3 align-items-center justify-content-between">
              <div className="d-flex align-items-center gap-2 flex-grow-1" style={{ maxWidth: 420 }}>
                <Search size={18} className="text-graphite" />
                <input
                  type="text"
                  className="border-0 w-100 bg-transparent"
                  style={{ outline: 'none' }}
                  placeholder="Search model, brand, SKU..."
                  value={filters.search}
                  onChange={(e) => updateFilter('search', e.target.value)}
                />
                {filters.search && (
                  <button type="button" className="btn btn-sm p-0 border-0" onClick={() => updateFilter('search', '')}>
                    <X size={15} />
                  </button>
                )}
              </div>

              <div className="d-flex align-items-center gap-2 flex-wrap">
                <button
                  type="button"
                  className="btn btn-sm btn-outline-dark rounded-0 d-lg-none d-inline-flex align-items-center gap-1"
                  onClick={() => setMobileFiltersOpen((v) => !v)}
                >
                  <SlidersHorizontal size={14} /> Filters
                </button>

                <select
                  className="stryde-select py-2"
                  style={{ width: 190 }}
                  value={filters.sort}
                  onChange={(e) => updateFilter('sort', e.target.value)}
                  aria-label="Sort products"
                >
                  <option value="newest">Sort: Newest Drops</option>
                  <option value="featured">Sort: Featured</option>
                  <option value="best_sellers">Sort: Best Sellers</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="rating">Top Rated</option>
                  <option value="name_asc">Name: A–Z</option>
                </select>

                <div className="btn-group">
                  <button type="button" className={`btn btn-sm rounded-0 ${viewMode === 'grid' ? 'btn-dark' : 'btn-outline-dark'}`} onClick={() => setViewMode('grid')} aria-label="Grid view">
                    <Grid size={16} />
                  </button>
                  <button type="button" className={`btn btn-sm rounded-0 ${viewMode === 'list' ? 'btn-dark' : 'btn-outline-dark'}`} onClick={() => setViewMode('list')} aria-label="List view">
                    <List size={16} />
                  </button>
                </div>
              </div>
            </div>

            <div className="shop-layout">
              <div className={`${mobileFiltersOpen ? 'd-block' : 'd-none'} d-lg-block`}>
                <FilterPanel />
              </div>

              <div>
                {loading ? (
                  <div className="product-grid-3">
                    {Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton" style={{ height: 350 }} />)}
                  </div>
                ) : products.length === 0 ? (
                  <div className="bg-white border p-5 text-center">
                    <h3 className="h5 fw-bold text-uppercase mb-2">No footwear matches those filters</h3>
                    <p className="text-graphite mb-3">Try adjusting your price range, UK size, or category selection.</p>
                    <button type="button" className="btn-stryde btn-lime btn-sm-stryde" onClick={resetFilters}>Reset Filters</button>
                  </div>
                ) : (
                  <div className={viewMode === 'grid' ? 'product-grid-3' : 'd-flex flex-column gap-3'}>
                    {products.map((p) => (
                      <ProductCard key={p.id} product={p} onQuickAdd={onQuickAdd} viewMode={viewMode} />
                    ))}
                  </div>
                )}

                {/* Pagination */}
                {pagination.totalPages > 1 && (
                  <div className="d-flex justify-content-center align-items-center gap-2 mt-5">
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-dark rounded-0 d-inline-flex align-items-center gap-1"
                      disabled={pagination.page <= 1}
                      onClick={() => updateFilter('page', pagination.page - 1)}
                    >
                      <ChevronLeft size={15} /> Prev
                    </button>
                    {Array.from({ length: pagination.totalPages }).map((_, idx) => {
                      const pNum = idx + 1;
                      if (pagination.totalPages > 7 && Math.abs(pNum - pagination.page) > 2 && pNum !== 1 && pNum !== pagination.totalPages) {
                        return null;
                      }
                      return (
                        <button
                          key={pNum}
                          type="button"
                          className={`btn btn-sm rounded-0 ${pagination.page === pNum ? 'btn-dark' : 'btn-outline-dark'}`}
                          onClick={() => updateFilter('page', pNum)}
                        >
                          {pNum}
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-dark rounded-0 d-inline-flex align-items-center gap-1"
                      disabled={pagination.page >= pagination.totalPages}
                      onClick={() => updateFilter('page', pagination.page + 1)}
                    >
                      Next <ChevronRight size={15} />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      )}
    </StorefrontLayout>
  );
}
