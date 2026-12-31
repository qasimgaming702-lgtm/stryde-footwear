export function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function safeJsonParse(str, fallback) {
  if (typeof str !== 'string') return fallback;
  try {
    return JSON.parse(str);
  } catch {
    return fallback;
  }
}

export function formatProduct(row, images = [], variants = []) {
  if (!row) return null;
  const sortedImages = [...images].sort((a, b) => {
    if (a.is_primary !== b.is_primary) return b.is_primary - a.is_primary;
    return a.sort_order - b.sort_order;
  });
  const totalStock = variants.reduce((sum, v) => sum + Number(v.stock_qty || 0), 0);
  const price = row.sale_price !== null && row.sale_price !== undefined && Number(row.sale_price) > 0 && Number(row.sale_price) < Number(row.regular_price)
    ? Number(row.sale_price)
    : Number(row.regular_price);
  const isOnSale = row.sale_price !== null && row.sale_price !== undefined && Number(row.sale_price) > 0 && Number(row.sale_price) < Number(row.regular_price);

  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    sku: row.sku,
    brand: row.brand,
    categoryId: row.category_id,
    categoryName: row.category_name || '',
    categorySlug: row.category_slug || '',
    gender: row.gender,
    collection: row.collection,
    description: row.description,
    specs: safeJsonParse(row.specs_json, {}),
    regularPrice: Number(row.regular_price),
    salePrice: row.sale_price !== null && row.sale_price !== undefined ? Number(row.sale_price) : null,
    effectivePrice: price,
    isOnSale,
    discountPercent: isOnSale ? Math.round((1 - price / Number(row.regular_price)) * 100) : 0,
    colors: safeJsonParse(row.colors_json, []),
    rating: Number(row.rating || 4.7),
    reviewCount: Number(row.review_count || 0),
    isFeatured: Boolean(row.is_featured),
    isNewDrop: Boolean(row.is_new_drop),
    isTrending: Boolean(row.is_trending),
    isBestSeller: Boolean(row.is_best_seller),
    isLimitedEdition: Boolean(row.is_limited_edition),
    isActive: Boolean(row.is_active),
    images: sortedImages.map((img) => ({
      id: img.id,
      url: img.url,
      alt: img.alt || row.name,
      isPrimary: Boolean(img.is_primary),
      sortOrder: img.sort_order,
    })),
    primaryImage: sortedImages[0]?.url || '',
    variants: variants.map((v) => ({
      id: v.id,
      sizeUk: v.size_uk,
      stockQty: Number(v.stock_qty || 0),
    })),
    totalStock,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function hydrateProducts(db, rows) {
  if (!rows.length) return [];
  const ids = rows.map((r) => r.id);
  const placeholders = ids.map(() => '?').join(',');
  const images = db
    .prepare(`SELECT * FROM product_images WHERE product_id IN (${placeholders}) ORDER BY is_primary DESC, sort_order ASC, id ASC`)
    .all(...ids);
  const variants = db
    .prepare(`SELECT * FROM product_variants WHERE product_id IN (${placeholders}) ORDER BY CAST(size_uk AS REAL) ASC, size_uk ASC`)
    .all(...ids);

  const imageMap = new Map();
  for (const img of images) {
    if (!imageMap.has(img.product_id)) imageMap.set(img.product_id, []);
    imageMap.get(img.product_id).push(img);
  }
  const variantMap = new Map();
  for (const v of variants) {
    if (!variantMap.has(v.product_id)) variantMap.set(v.product_id, []);
    variantMap.get(v.product_id).push(v);
  }

  return rows.map((row) => formatProduct(row, imageMap.get(row.id) || [], variantMap.get(row.id) || []));
}

export function getSettingsMap(db) {
  const rows = db.prepare('SELECT key, value FROM settings').all();
  const map = {};
  for (const r of rows) {
    map[r.key] = r.value;
  }
  return map;
}

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

export function generateOrderNumber() {
  const now = new Date();
  const y = String(now.getFullYear()).slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = Math.random().toString(36).substring(2, 7).toUpperCase();
  return `STR-${y}${m}${d}-${rand}`;
}
