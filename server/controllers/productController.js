import { db, withTransaction } from '../config/db.js';
import { hydrateProducts, slugify } from '../utils/helpers.js';

export function listProducts(req, res) {
  const {
    category,
    brand,
    minPrice,
    maxPrice,
    size,
    color,
    gender,
    collection,
    inStock,
    onSale,
    featured,
    newDrop,
    trending,
    bestSeller,
    limitedEdition,
    search,
    sort = 'newest',
    page = 1,
    limit = 12,
    includeInactive,
  } = req.query;

  const conditions = [];
  const params = [];

  if (!(includeInactive === 'true' && req.session?.admin)) {
    conditions.push('p.is_active = 1');
  }

  if (category && category !== 'all') {
    conditions.push('(c.slug = ? OR c.name = ?)');
    params.push(String(category), String(category));
  }

  if (brand) {
    const brands = String(brand).split(',').map((b) => b.trim()).filter(Boolean);
    if (brands.length) {
      conditions.push(`p.brand IN (${brands.map(() => '?').join(',')})`);
      params.push(...brands);
    }
  }

  if (gender && gender !== 'all') {
    const genders = String(gender).split(',').map((g) => g.trim()).filter(Boolean);
    if (genders.length) {
      conditions.push(`p.gender IN (${genders.map(() => '?').join(',')})`);
      params.push(...genders);
    }
  }

  if (collection && collection !== 'all') {
    conditions.push('LOWER(p.collection) = LOWER(?)');
    params.push(String(collection));
  }

  if (minPrice !== undefined && minPrice !== '') {
    conditions.push('COALESCE(CASE WHEN p.sale_price > 0 AND p.sale_price < p.regular_price THEN p.sale_price ELSE NULL END, p.regular_price) >= ?');
    params.push(Number(minPrice));
  }

  if (maxPrice !== undefined && maxPrice !== '') {
    conditions.push('COALESCE(CASE WHEN p.sale_price > 0 AND p.sale_price < p.regular_price THEN p.sale_price ELSE NULL END, p.regular_price) <= ?');
    params.push(Number(maxPrice));
  }

  if (size) {
    const sizes = String(size).split(',').map((s) => s.trim()).filter(Boolean);
    if (sizes.length) {
      conditions.push(
        `EXISTS (SELECT 1 FROM product_variants pv WHERE pv.product_id = p.id AND pv.size_uk IN (${sizes.map(() => '?').join(',')}) AND pv.stock_qty > 0)`
      );
      params.push(...sizes);
    }
  }

  if (color) {
    const colors = String(color).split(',').map((c) => c.trim().toLowerCase()).filter(Boolean);
    if (colors.length) {
      const colorClauses = colors.map(() => 'LOWER(p.colors_json) LIKE ?');
      conditions.push(`(${colorClauses.join(' OR ')})`);
      params.push(...colors.map((c) => `%${c}%`));
    }
  }

  if (inStock === 'true') {
    conditions.push('EXISTS (SELECT 1 FROM product_variants pv WHERE pv.product_id = p.id AND pv.stock_qty > 0)');
  } else if (inStock === 'false') {
    conditions.push('NOT EXISTS (SELECT 1 FROM product_variants pv WHERE pv.product_id = p.id AND pv.stock_qty > 0)');
  }

  if (onSale === 'true') {
    conditions.push('p.sale_price IS NOT NULL AND p.sale_price > 0 AND p.sale_price < p.regular_price');
  }
  if (featured === 'true') conditions.push('p.is_featured = 1');
  if (newDrop === 'true') conditions.push('p.is_new_drop = 1');
  if (trending === 'true') conditions.push('p.is_trending = 1');
  if (bestSeller === 'true') conditions.push('p.is_best_seller = 1');
  if (limitedEdition === 'true') conditions.push('p.is_limited_edition = 1');

  if (search && String(search).trim()) {
    const q = `%${String(search).trim().toLowerCase()}%`;
    conditions.push('(LOWER(p.name) LIKE ? OR LOWER(p.brand) LIKE ? OR LOWER(p.sku) LIKE ? OR LOWER(c.name) LIKE ? OR LOWER(p.description) LIKE ?)');
    params.push(q, q, q, q, q);
  }

  const whereSql = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const sortMap = {
    newest: 'p.is_new_drop DESC, p.created_at DESC, p.id DESC',
    price_asc: 'COALESCE(CASE WHEN p.sale_price > 0 AND p.sale_price < p.regular_price THEN p.sale_price ELSE NULL END, p.regular_price) ASC',
    price_desc: 'COALESCE(CASE WHEN p.sale_price > 0 AND p.sale_price < p.regular_price THEN p.sale_price ELSE NULL END, p.regular_price) DESC',
    rating: 'p.rating DESC, p.review_count DESC',
    name_asc: 'p.name ASC',
    best_sellers: 'p.is_best_seller DESC, p.review_count DESC, p.rating DESC',
    featured: 'p.is_featured DESC, p.is_new_drop DESC, p.id DESC',
  };
  const orderBy = sortMap[sort] || sortMap.newest;

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 12));
  const offset = (pageNum - 1) * limitNum;

  const countRow = db
    .prepare(`SELECT COUNT(*) as total FROM products p JOIN categories c ON c.id = p.category_id ${whereSql}`)
    .get(...params);

  const rows = db
    .prepare(`
      SELECT p.*, c.name AS category_name, c.slug AS category_slug
      FROM products p
      JOIN categories c ON c.id = p.category_id
      ${whereSql}
      ORDER BY ${orderBy}
      LIMIT ? OFFSET ?
    `)
    .all(...params, limitNum, offset);

  const products = hydrateProducts(db, rows);

  return res.json({
    products,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total: Number(countRow?.total || 0),
      totalPages: Math.max(1, Math.ceil(Number(countRow?.total || 0) / limitNum)),
    },
  });
}

export function getFilterMeta(_req, res) {
  const categories = db
    .prepare(`
      SELECT c.id, c.name, c.slug, c.description, c.image_url,
             COUNT(CASE WHEN p.is_active = 1 THEN 1 END) AS product_count
      FROM categories c
      LEFT JOIN products p ON p.category_id = c.id
      WHERE c.is_active = 1
      GROUP BY c.id
      ORDER BY c.display_order ASC, c.name ASC
    `)
    .all();

  const brands = db
    .prepare('SELECT brand, COUNT(*) AS count FROM products WHERE is_active = 1 GROUP BY brand ORDER BY brand ASC')
    .all();

  const sizes = db
    .prepare('SELECT DISTINCT size_uk FROM product_variants ORDER BY CAST(size_uk AS REAL) ASC, size_uk ASC')
    .all()
    .map((r) => r.size_uk);

  const genders = db
    .prepare('SELECT DISTINCT gender FROM products WHERE is_active = 1 ORDER BY gender ASC')
    .all()
    .map((r) => r.gender);

  const collections = db
    .prepare('SELECT DISTINCT collection FROM products WHERE is_active = 1 ORDER BY collection ASC')
    .all()
    .map((r) => r.collection);

  const priceRange = db
    .prepare(`
      SELECT
        MIN(COALESCE(CASE WHEN sale_price > 0 AND sale_price < regular_price THEN sale_price ELSE NULL END, regular_price)) AS minPrice,
        MAX(regular_price) AS maxPrice
      FROM products WHERE is_active = 1
    `)
    .get();

  const colorRows = db.prepare('SELECT colors_json FROM products WHERE is_active = 1').all();
  const colorMap = new Map();
  for (const row of colorRows) {
    try {
      const list = JSON.parse(row.colors_json || '[]');
      for (const c of list) {
        if (c && c.name && !colorMap.has(c.name.toLowerCase())) {
          colorMap.set(c.name.toLowerCase(), { name: c.name, hex: c.hex || '#111111' });
        }
      }
    } catch {
      // ignore malformed
    }
  }

  return res.json({
    categories,
    brands,
    sizes,
    genders,
    collections,
    colors: Array.from(colorMap.values()).sort((a, b) => a.name.localeCompare(b.name)),
    priceRange: {
      min: Math.floor(Number(priceRange?.minPrice || 0)),
      max: Math.ceil(Number(priceRange?.maxPrice || 400)),
    },
  });
}

export function getProductBySlugOrId(req, res) {
  const key = String(req.params.slugOrId || '').trim();
  const isNumeric = /^\d+$/.test(key);
  const row = db
    .prepare(`
      SELECT p.*, c.name AS category_name, c.slug AS category_slug
      FROM products p
      JOIN categories c ON c.id = p.category_id
      WHERE ${isNumeric ? 'p.id = ?' : 'p.slug = ?'}
    `)
    .get(isNumeric ? Number(key) : key);

  if (!row || (!row.is_active && !req.session?.admin)) {
    return res.status(404).json({ error: 'Product not found.' });
  }

  const [product] = hydrateProducts(db, [row]);

  const relatedRows = db
    .prepare(`
      SELECT p.*, c.name AS category_name, c.slug AS category_slug
      FROM products p
      JOIN categories c ON c.id = p.category_id
      WHERE p.is_active = 1 AND p.id != ? AND (p.category_id = ? OR p.brand = ?)
      ORDER BY CASE WHEN p.category_id = ? THEN 0 ELSE 1 END, p.is_featured DESC, p.rating DESC
      LIMIT 4
    `)
    .all(row.id, row.category_id, row.brand, row.category_id);

  const related = hydrateProducts(db, relatedRows);

  const reviews = db
    .prepare(`
      SELECT id, author_name AS authorName, author_location AS authorLocation, rating, title, comment,
             is_verified AS isVerified, created_at AS createdAt
      FROM reviews
      WHERE product_id = ? AND is_approved = 1
      ORDER BY created_at DESC, id DESC
    `)
    .all(row.id);

  return res.json({ product, related, reviews });
}

export function createProduct(req, res) {
  const {
    name,
    sku,
    brand,
    categoryId,
    gender = 'Unisex',
    collection = 'Core',
    description = '',
    specs = {},
    regularPrice,
    salePrice,
    colors = [],
    variants = [],
    imageUrls = [],
    isFeatured = false,
    isNewDrop = false,
    isTrending = false,
    isBestSeller = false,
    isLimitedEdition = false,
    isActive = true,
  } = req.body;

  if (!name || !sku || !brand || !categoryId || regularPrice === undefined || Number(regularPrice) <= 0) {
    return res.status(400).json({ error: 'Name, SKU, brand, category, and a positive regular price are required.' });
  }

  const category = db.prepare('SELECT id FROM categories WHERE id = ?').get(Number(categoryId));
  if (!category) {
    return res.status(400).json({ error: 'Selected category does not exist.' });
  }

  const parsedSale = salePrice !== '' && salePrice !== null && salePrice !== undefined ? Number(salePrice) : null;
  if (parsedSale !== null && (Number.isNaN(parsedSale) || parsedSale < 0 || parsedSale >= Number(regularPrice))) {
    return res.status(400).json({ error: 'Sale price must be positive and less than regular price.' });
  }

  let slug = slugify(name);
  const existingSlug = db.prepare('SELECT id FROM products WHERE slug = ?').get(slug);
  if (existingSlug) {
    slug = `${slug}-${Date.now().toString(36).slice(-4)}`;
  }

  const existingSku = db.prepare('SELECT id FROM products WHERE UPPER(sku) = UPPER(?)').get(String(sku).trim());
  if (existingSku) {
    return res.status(409).json({ error: `A product with SKU "${sku}" already exists.` });
  }

  try {
    const productId = withTransaction(() => {
      const result = db
        .prepare(`
          INSERT INTO products (
            name, slug, sku, brand, category_id, gender, collection, description, specs_json,
            regular_price, sale_price, colors_json, is_featured, is_new_drop, is_trending,
            is_best_seller, is_limited_edition, is_active
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `)
        .run(
          String(name).trim(),
          slug,
          String(sku).trim().toUpperCase(),
          String(brand).trim(),
          Number(categoryId),
          String(gender),
          String(collection),
          String(description).trim(),
          JSON.stringify(typeof specs === 'object' && specs ? specs : {}),
          Number(regularPrice),
          parsedSale,
          JSON.stringify(Array.isArray(colors) ? colors : []),
          isFeatured ? 1 : 0,
          isNewDrop ? 1 : 0,
          isTrending ? 1 : 0,
          isBestSeller ? 1 : 0,
          isLimitedEdition ? 1 : 0,
          isActive ? 1 : 0
        );

      const newId = Number(result.lastInsertRowid);

      const insertImg = db.prepare('INSERT INTO product_images (product_id, url, alt, is_primary, sort_order) VALUES (?, ?, ?, ?, ?)');
      if (Array.isArray(imageUrls)) {
        imageUrls.filter((u) => typeof u === 'string' && u.trim()).forEach((url, idx) => {
          insertImg.run(newId, url.trim(), String(name).trim(), idx === 0 ? 1 : 0, idx);
        });
      }

      const insertVar = db.prepare('INSERT INTO product_variants (product_id, size_uk, stock_qty) VALUES (?, ?, ?)');
      if (Array.isArray(variants)) {
        for (const v of variants) {
          if (v && v.sizeUk !== undefined && String(v.sizeUk).trim() !== '') {
            insertVar.run(newId, String(v.sizeUk).trim(), Math.max(0, Number(v.stockQty) || 0));
          }
        }
      }

      return newId;
    });

    const row = db
      .prepare('SELECT p.*, c.name AS category_name, c.slug AS category_slug FROM products p JOIN categories c ON c.id = p.category_id WHERE p.id = ?')
      .get(productId);
    return res.status(201).json({ product: hydrateProducts(db, [row])[0] });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Failed to create product.' });
  }
}

export function updateProduct(req, res) {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Product not found.' });
  }

  const {
    name,
    sku,
    brand,
    categoryId,
    gender,
    collection,
    description,
    specs,
    regularPrice,
    salePrice,
    colors,
    variants,
    imageUrls,
    isFeatured,
    isNewDrop,
    isTrending,
    isBestSeller,
    isLimitedEdition,
    isActive,
  } = req.body;

  const nextName = name !== undefined ? String(name).trim() : existing.name;
  const nextSku = sku !== undefined ? String(sku).trim().toUpperCase() : existing.sku;
  const nextRegular = regularPrice !== undefined ? Number(regularPrice) : Number(existing.regular_price);
  const nextSale = salePrice === '' || salePrice === null
    ? null
    : salePrice !== undefined
      ? Number(salePrice)
      : existing.sale_price;

  if (!nextName || !nextSku || nextRegular <= 0) {
    return res.status(400).json({ error: 'Valid name, SKU, and regular price are required.' });
  }
  if (nextSale !== null && (Number.isNaN(nextSale) || nextSale < 0 || nextSale >= nextRegular)) {
    return res.status(400).json({ error: 'Sale price must be less than regular price.' });
  }

  const skuConflict = db.prepare('SELECT id FROM products WHERE UPPER(sku) = UPPER(?) AND id != ?').get(nextSku, id);
  if (skuConflict) {
    return res.status(409).json({ error: `SKU "${nextSku}" is already used by another product.` });
  }

  try {
    withTransaction(() => {
      db.prepare(`
        UPDATE products SET
          name = ?, sku = ?, brand = ?, category_id = ?, gender = ?, collection = ?,
          description = ?, specs_json = ?, regular_price = ?, sale_price = ?, colors_json = ?,
          is_featured = ?, is_new_drop = ?, is_trending = ?, is_best_seller = ?,
          is_limited_edition = ?, is_active = ?, updated_at = datetime('now')
        WHERE id = ?
      `).run(
        nextName,
        nextSku,
        brand !== undefined ? String(brand).trim() : existing.brand,
        categoryId !== undefined ? Number(categoryId) : existing.category_id,
        gender !== undefined ? String(gender) : existing.gender,
        collection !== undefined ? String(collection) : existing.collection,
        description !== undefined ? String(description).trim() : existing.description,
        specs !== undefined ? JSON.stringify(specs || {}) : existing.specs_json,
        nextRegular,
        nextSale,
        colors !== undefined ? JSON.stringify(Array.isArray(colors) ? colors : []) : existing.colors_json,
        isFeatured !== undefined ? (isFeatured ? 1 : 0) : existing.is_featured,
        isNewDrop !== undefined ? (isNewDrop ? 1 : 0) : existing.is_new_drop,
        isTrending !== undefined ? (isTrending ? 1 : 0) : existing.is_trending,
        isBestSeller !== undefined ? (isBestSeller ? 1 : 0) : existing.is_best_seller,
        isLimitedEdition !== undefined ? (isLimitedEdition ? 1 : 0) : existing.is_limited_edition,
        isActive !== undefined ? (isActive ? 1 : 0) : existing.is_active,
        id
      );

      if (Array.isArray(imageUrls)) {
        db.prepare('DELETE FROM product_images WHERE product_id = ?').run(id);
        const insertImg = db.prepare('INSERT INTO product_images (product_id, url, alt, is_primary, sort_order) VALUES (?, ?, ?, ?, ?)');
        imageUrls.filter((u) => typeof u === 'string' && u.trim()).forEach((url, idx) => {
          insertImg.run(id, url.trim(), nextName, idx === 0 ? 1 : 0, idx);
        });
      }

      if (Array.isArray(variants)) {
        db.prepare('DELETE FROM product_variants WHERE product_id = ?').run(id);
        const insertVar = db.prepare('INSERT INTO product_variants (product_id, size_uk, stock_qty) VALUES (?, ?, ?)');
        for (const v of variants) {
          if (v && v.sizeUk !== undefined && String(v.sizeUk).trim() !== '') {
            insertVar.run(id, String(v.sizeUk).trim(), Math.max(0, Number(v.stockQty) || 0));
          }
        }
      }
    });

    const row = db
      .prepare('SELECT p.*, c.name AS category_name, c.slug AS category_slug FROM products p JOIN categories c ON c.id = p.category_id WHERE p.id = ?')
      .get(id);
    return res.json({ product: hydrateProducts(db, [row])[0] });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Failed to update product.' });
  }
}

export function deleteProduct(req, res) {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT id FROM products WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Product not found.' });
  }
  db.prepare('DELETE FROM products WHERE id = ?').run(id);
  return res.json({ ok: true, id });
}

export function uploadProductImages(req, res) {
  if (!req.files || !req.files.length) {
    return res.status(400).json({ error: 'No images were uploaded.' });
  }
  const urls = req.files.map((f) => `/uploads/${f.filename}`);
  return res.status(201).json({ urls });
}

export function updateVariantStock(req, res) {
  const productId = Number(req.params.id);
  const { sizeUk, stockQty } = req.body;
  if (!sizeUk || stockQty === undefined || Number(stockQty) < 0) {
    return res.status(400).json({ error: 'Valid UK size and non-negative stock quantity are required.' });
  }
  const exists = db.prepare('SELECT id FROM product_variants WHERE product_id = ? AND size_uk = ?').get(productId, String(sizeUk));
  if (exists) {
    db.prepare('UPDATE product_variants SET stock_qty = ? WHERE id = ?').run(Math.floor(Number(stockQty)), exists.id);
  } else {
    db.prepare('INSERT INTO product_variants (product_id, size_uk, stock_qty) VALUES (?, ?, ?)').run(productId, String(sizeUk), Math.floor(Number(stockQty)));
  }
  db.prepare("UPDATE products SET updated_at = datetime('now') WHERE id = ?").run(productId);
  const variants = db.prepare('SELECT id, size_uk AS sizeUk, stock_qty AS stockQty FROM product_variants WHERE product_id = ? ORDER BY CAST(size_uk AS REAL) ASC').all(productId);
  return res.json({ ok: true, variants });
}
