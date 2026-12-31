import { db } from '../config/db.js';
import { slugify } from '../utils/helpers.js';

export function listCategories(req, res) {
  const includeInactive = req.query.includeInactive === 'true' && req.session?.admin;
  const rows = db
    .prepare(`
      SELECT c.*, COUNT(p.id) AS product_count
      FROM categories c
      LEFT JOIN products p ON p.category_id = c.id ${includeInactive ? '' : 'AND p.is_active = 1'}
      ${includeInactive ? '' : 'WHERE c.is_active = 1'}
      GROUP BY c.id
      ORDER BY c.display_order ASC, c.name ASC
    `)
    .all();

  return res.json({
    categories: rows.map((r) => ({
      id: r.id,
      name: r.name,
      slug: r.slug,
      description: r.description,
      imageUrl: r.image_url,
      displayOrder: r.display_order,
      isActive: Boolean(r.is_active),
      productCount: Number(r.product_count || 0),
    })),
  });
}

export function createCategory(req, res) {
  const { name, description = '', imageUrl = '', displayOrder = 0, isActive = true } = req.body;
  if (!name || !String(name).trim()) {
    return res.status(400).json({ error: 'Category name is required.' });
  }
  const slug = slugify(name);
  const conflict = db.prepare('SELECT id FROM categories WHERE slug = ? OR LOWER(name) = LOWER(?)').get(slug, String(name).trim());
  if (conflict) {
    return res.status(409).json({ error: 'A category with that name already exists.' });
  }
  const result = db
    .prepare('INSERT INTO categories (name, slug, description, image_url, display_order, is_active) VALUES (?, ?, ?, ?, ?, ?)')
    .run(String(name).trim(), slug, String(description).trim(), String(imageUrl).trim(), Number(displayOrder) || 0, isActive ? 1 : 0);

  const row = db.prepare('SELECT * FROM categories WHERE id = ?').get(Number(result.lastInsertRowid));
  return res.status(201).json({
    category: {
      id: row.id,
      name: row.name,
      slug: row.slug,
      description: row.description,
      imageUrl: row.image_url,
      displayOrder: row.display_order,
      isActive: Boolean(row.is_active),
      productCount: 0,
    },
  });
}

export function updateCategory(req, res) {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM categories WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Category not found.' });
  }

  const nextName = req.body.name !== undefined ? String(req.body.name).trim() : existing.name;
  const nextSlug = req.body.name !== undefined ? slugify(nextName) : existing.slug;
  if (!nextName) {
    return res.status(400).json({ error: 'Category name cannot be empty.' });
  }

  db.prepare(`
    UPDATE categories SET name = ?, slug = ?, description = ?, image_url = ?, display_order = ?, is_active = ?
    WHERE id = ?
  `).run(
    nextName,
    nextSlug,
    req.body.description !== undefined ? String(req.body.description).trim() : existing.description,
    req.body.imageUrl !== undefined ? String(req.body.imageUrl).trim() : existing.image_url,
    req.body.displayOrder !== undefined ? Number(req.body.displayOrder) || 0 : existing.display_order,
    req.body.isActive !== undefined ? (req.body.isActive ? 1 : 0) : existing.is_active,
    id
  );

  const row = db.prepare('SELECT * FROM categories WHERE id = ?').get(id);
  const count = db.prepare('SELECT COUNT(*) AS cnt FROM products WHERE category_id = ?').get(id);
  return res.json({
    category: {
      id: row.id,
      name: row.name,
      slug: row.slug,
      description: row.description,
      imageUrl: row.image_url,
      displayOrder: row.display_order,
      isActive: Boolean(row.is_active),
      productCount: Number(count?.cnt || 0),
    },
  });
}

export function deleteCategory(req, res) {
  const id = Number(req.params.id);
  const used = db.prepare('SELECT COUNT(*) AS cnt FROM products WHERE category_id = ?').get(id);
  if (Number(used?.cnt || 0) > 0) {
    return res.status(400).json({ error: 'Cannot delete a category that still has products assigned. Reassign or remove its products first.' });
  }
  const result = db.prepare('DELETE FROM categories WHERE id = ?').run(id);
  if (!result.changes) {
    return res.status(404).json({ error: 'Category not found.' });
  }
  return res.json({ ok: true, id });
}
