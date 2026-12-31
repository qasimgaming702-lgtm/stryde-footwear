import { db } from '../config/db.js';
import { getSettingsMap, isValidEmail } from '../utils/helpers.js';

export function getAnalytics(_req, res) {
  const totalSalesRow = db
    .prepare("SELECT COALESCE(SUM(grand_total), 0) AS total FROM orders WHERE status != 'Cancelled'")
    .get();
  const totalOrdersRow = db.prepare('SELECT COUNT(*) AS count FROM orders').get();
  const pendingOrdersRow = db.prepare("SELECT COUNT(*) AS count FROM orders WHERE status = 'Pending'").get();
  const totalProductsRow = db.prepare('SELECT COUNT(*) AS count FROM products WHERE is_active = 1').get();
  const totalCustomersRow = db.prepare('SELECT COUNT(*) AS count FROM customers').get();
  const lowStockRow = db
    .prepare(`
      SELECT COUNT(*) AS count FROM (
        SELECT p.id, COALESCE(SUM(pv.stock_qty), 0) AS total_stock
        FROM products p
        LEFT JOIN product_variants pv ON pv.product_id = p.id
        WHERE p.is_active = 1
        GROUP BY p.id
        HAVING total_stock <= 10
      )
    `)
    .get();

  const revenueByMonth = db
    .prepare(`
      SELECT strftime('%Y-%m', created_at) AS month,
             COALESCE(SUM(grand_total), 0) AS revenue,
             COUNT(*) AS orders
      FROM orders
      WHERE status != 'Cancelled'
      GROUP BY month
      ORDER BY month ASC
      LIMIT 12
    `)
    .all();

  const ordersByStatus = db
    .prepare('SELECT status, COUNT(*) AS count FROM orders GROUP BY status ORDER BY count DESC')
    .all();

  const salesByCategory = db
    .prepare(`
      SELECT c.name AS category, COALESCE(SUM(oi.line_total), 0) AS revenue, COALESCE(SUM(oi.quantity), 0) AS units
      FROM order_items oi
      JOIN orders o ON o.id = oi.order_id
      LEFT JOIN products p ON p.id = oi.product_id
      LEFT JOIN categories c ON c.id = p.category_id
      WHERE o.status != 'Cancelled' AND c.name IS NOT NULL
      GROUP BY c.id
      ORDER BY revenue DESC
      LIMIT 8
    `)
    .all();

  const bestSellingShoes = db
    .prepare(`
      SELECT oi.product_id AS productId, oi.product_name AS name, oi.product_image AS image,
             SUM(oi.quantity) AS unitsSold, SUM(oi.line_total) AS revenue
      FROM order_items oi
      JOIN orders o ON o.id = oi.order_id
      WHERE o.status != 'Cancelled'
      GROUP BY oi.product_name
      ORDER BY unitsSold DESC, revenue DESC
      LIMIT 6
    `)
    .all();

  const recentOrders = db
    .prepare(`
      SELECT id, order_number AS orderNumber, customer_name AS customerName, city,
             status, grand_total AS grandTotal, created_at AS createdAt
      FROM orders
      ORDER BY created_at DESC, id DESC
      LIMIT 8
    `)
    .all();

  const inventoryAlerts = db
    .prepare(`
      SELECT p.id AS productId, p.name, p.sku, pv.size_uk AS sizeUk, pv.stock_qty AS stockQty
      FROM product_variants pv
      JOIN products p ON p.id = pv.product_id
      WHERE p.is_active = 1 AND pv.stock_qty <= 3
      ORDER BY pv.stock_qty ASC, p.name ASC
      LIMIT 12
    `)
    .all();

  return res.json({
    kpis: {
      totalSales: Number(totalSalesRow?.total || 0),
      totalOrders: Number(totalOrdersRow?.count || 0),
      pendingOrders: Number(pendingOrdersRow?.count || 0),
      totalProducts: Number(totalProductsRow?.count || 0),
      totalCustomers: Number(totalCustomersRow?.count || 0),
      lowStock: Number(lowStockRow?.count || 0),
    },
    revenueByMonth,
    ordersByStatus,
    salesByCategory,
    bestSellingShoes,
    recentOrders,
    inventoryAlerts,
  });
}

export function listCustomers(_req, res) {
  const customers = db
    .prepare(`
      SELECT c.id, c.full_name AS fullName, c.email, c.phone, c.address, c.city, c.postal_code AS postalCode,
             c.created_at AS createdAt,
             COUNT(o.id) AS orderCount,
             COALESCE(SUM(CASE WHEN o.status != 'Cancelled' THEN o.grand_total ELSE 0 END), 0) AS totalSpent,
             MAX(o.created_at) AS lastOrderAt
      FROM customers c
      LEFT JOIN orders o ON o.customer_id = c.id
      GROUP BY c.id
      ORDER BY totalSpent DESC, c.created_at DESC
    `)
    .all();
  return res.json({ customers });
}

export function listReviews(req, res) {
  const featured = req.query.featured === 'true';
  const all = req.query.all === 'true' && req.session?.admin;
  const conditions = [];
  if (!all) conditions.push('r.is_approved = 1');
  if (featured) conditions.push('r.is_featured = 1');
  const whereSql = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const reviews = db
    .prepare(`
      SELECT r.id, r.product_id AS productId, p.name AS productName, p.slug AS productSlug,
             r.author_name AS authorName, r.author_location AS authorLocation,
             r.rating, r.title, r.comment, r.is_verified AS isVerified,
             r.is_approved AS isApproved, r.is_featured AS isFeatured, r.created_at AS createdAt
      FROM reviews r
      LEFT JOIN products p ON p.id = r.product_id
      ${whereSql}
      ORDER BY r.created_at DESC, r.id DESC
    `)
    .all();
  return res.json({ reviews });
}

export function createReview(req, res) {
  const { productId, authorName, authorLocation = '', rating, title = '', comment } = req.body;
  const numRating = Number(rating);
  if (!authorName || !comment || numRating < 1 || numRating > 5) {
    return res.status(400).json({ error: 'Name, rating (1–5), and review comment are required.' });
  }
  const result = db
    .prepare('INSERT INTO reviews (product_id, author_name, author_location, rating, title, comment, is_verified, is_approved) VALUES (?, ?, ?, ?, ?, ?, 0, 1)')
    .run(productId ? Number(productId) : null, String(authorName).trim(), String(authorLocation).trim(), Math.round(numRating), String(title).trim(), String(comment).trim());

  if (productId) {
    const stats = db.prepare('SELECT AVG(rating) AS avgRating, COUNT(*) AS cnt FROM reviews WHERE product_id = ? AND is_approved = 1').get(Number(productId));
    db.prepare('UPDATE products SET rating = ?, review_count = ? WHERE id = ?').run(
      Number(Number(stats?.avgRating || 5).toFixed(1)),
      Number(stats?.cnt || 0),
      Number(productId)
    );
  }

  return res.status(201).json({ id: Number(result.lastInsertRowid), message: 'Thank you! Your review has been published.' });
}

export function updateReview(req, res) {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM reviews WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Review not found.' });

  const isApproved = req.body.isApproved !== undefined ? (req.body.isApproved ? 1 : 0) : existing.is_approved;
  const isFeatured = req.body.isFeatured !== undefined ? (req.body.isFeatured ? 1 : 0) : existing.is_featured;
  db.prepare('UPDATE reviews SET is_approved = ?, is_featured = ? WHERE id = ?').run(isApproved, isFeatured, id);
  return res.json({ ok: true });
}

export function deleteReview(req, res) {
  const id = Number(req.params.id);
  db.prepare('DELETE FROM reviews WHERE id = ?').run(id);
  return res.json({ ok: true });
}

export function subscribeNewsletter(req, res) {
  const email = String(req.body.email || '').trim().toLowerCase();
  if (!isValidEmail(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  const existing = db.prepare('SELECT id FROM newsletter_subscribers WHERE email = ?').get(email);
  if (existing) {
    return res.json({ ok: true, message: 'You are already subscribed to STRYDE Drops.' });
  }
  db.prepare('INSERT INTO newsletter_subscribers (email) VALUES (?)').run(email);
  return res.status(201).json({ ok: true, message: 'Welcome to STRYDE. You will get early access to limited drops.' });
}

export function getSettings(_req, res) {
  return res.json({ settings: getSettingsMap(db) });
}

export function updateSettings(req, res) {
  const updates = req.body.settings || req.body;
  if (!updates || typeof updates !== 'object') {
    return res.status(400).json({ error: 'Invalid settings payload.' });
  }
  const upsert = db.prepare(`
    INSERT INTO settings (key, value, updated_at) VALUES (?, ?, datetime('now'))
    ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')
  `);
  for (const [k, v] of Object.entries(updates)) {
    upsert.run(String(k), String(v ?? ''));
  }
  return res.json({ settings: getSettingsMap(db) });
}

export function getInventory(req, res) {
  const { search, stockFilter = 'all' } = req.query;
  const rows = db
    .prepare(`
      SELECT p.id, p.name, p.sku, p.brand, c.name AS categoryName,
             (SELECT url FROM product_images pi WHERE pi.product_id = p.id ORDER BY pi.is_primary DESC, pi.sort_order ASC LIMIT 1) AS image
      FROM products p
      JOIN categories c ON c.id = p.category_id
      ${search ? 'WHERE LOWER(p.name) LIKE ? OR LOWER(p.sku) LIKE ? OR LOWER(p.brand) LIKE ?' : ''}
      ORDER BY p.name ASC
    `)
    .all(...(search ? Array(3).fill(`%${String(search).toLowerCase()}%`) : []));

  const varStmt = db.prepare('SELECT id, size_uk AS sizeUk, stock_qty AS stockQty FROM product_variants WHERE product_id = ? ORDER BY CAST(size_uk AS REAL) ASC');

  let items = rows.map((r) => {
    const variants = varStmt.all(r.id);
    const totalStock = variants.reduce((s, v) => s + Number(v.stockQty || 0), 0);
    const hasOutOfStockSize = variants.some((v) => Number(v.stockQty) === 0);
    return { ...r, variants, totalStock, hasOutOfStockSize };
  });

  if (stockFilter === 'low') {
    items = items.filter((i) => i.totalStock > 0 && i.totalStock <= 15);
  } else if (stockFilter === 'out') {
    items = items.filter((i) => i.totalStock === 0 || i.hasOutOfStockSize);
  }

  return res.json({ inventory: items });
}
