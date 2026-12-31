import { db, withTransaction } from '../config/db.js';
import { generateOrderNumber, getSettingsMap, isValidEmail } from '../utils/helpers.js';

const VALID_STATUSES = new Set(['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled']);

export function createOrder(req, res) {
  const {
    customerName,
    customerEmail,
    customerPhone,
    shippingAddress,
    city,
    postalCode,
    notes = '',
    items = [],
  } = req.body;

  if (!customerName || !isValidEmail(customerEmail) || !customerPhone || !shippingAddress || !city || !postalCode) {
    return res.status(400).json({ error: 'Please complete all required shipping and contact details.' });
  }
  if (!Array.isArray(items) || !items.length) {
    return res.status(400).json({ error: 'Your cart is empty.' });
  }

  const settings = getSettingsMap(db);
  const freeShippingThreshold = Number(settings.free_shipping_threshold || 150);
  const standardShippingFee = Number(settings.shipping_fee || 12);

  try {
    const order = withTransaction(() => {
      let subtotal = 0;
      let regularTotal = 0;
      const verifiedItems = [];

      for (const item of items) {
        const productId = Number(item.productId);
        const sizeUk = String(item.sizeUk || '').trim();
        const quantity = Math.max(1, Math.floor(Number(item.quantity) || 0));
        const color = String(item.color || '').trim();

        const product = db.prepare('SELECT * FROM products WHERE id = ? AND is_active = 1').get(productId);
        if (!product) {
          throw new Error('One of the items in your cart is no longer available.');
        }

        const variant = db.prepare('SELECT * FROM product_variants WHERE product_id = ? AND size_uk = ?').get(productId, sizeUk);
        if (!variant || Number(variant.stock_qty) < quantity) {
          throw new Error(`Insufficient stock for ${product.name} in UK ${sizeUk}. Only ${variant ? variant.stock_qty : 0} left.`);
        }

        const primaryImg = db
          .prepare('SELECT url FROM product_images WHERE product_id = ? ORDER BY is_primary DESC, sort_order ASC LIMIT 1')
          .get(productId);

        const regularPrice = Number(product.regular_price);
        const hasSale = product.sale_price !== null && Number(product.sale_price) > 0 && Number(product.sale_price) < regularPrice;
        const unitPrice = hasSale ? Number(product.sale_price) : regularPrice;
        const lineTotal = unitPrice * quantity;

        regularTotal += regularPrice * quantity;
        subtotal += lineTotal;

        db.prepare('UPDATE product_variants SET stock_qty = stock_qty - ? WHERE id = ?').run(quantity, variant.id);

        verifiedItems.push({
          productId,
          productName: product.name,
          productSku: product.sku,
          productImage: primaryImg?.url || '',
          color,
          sizeUk,
          quantity,
          unitPrice,
          regularPrice,
          lineTotal,
        });
      }

      const discountTotal = Math.max(0, Number((regularTotal - subtotal).toFixed(2)));
      const shippingFee = subtotal >= freeShippingThreshold ? 0 : standardShippingFee;
      const grandTotal = Number((subtotal + shippingFee).toFixed(2));

      const normalizedEmail = String(customerEmail).trim().toLowerCase();
      let customer = db.prepare('SELECT id FROM customers WHERE LOWER(email) = ?').get(normalizedEmail);
      if (customer) {
        db.prepare(`
          UPDATE customers SET full_name = ?, phone = ?, address = ?, city = ?, postal_code = ?, updated_at = datetime('now')
          WHERE id = ?
        `).run(
          String(customerName).trim(),
          String(customerPhone).trim(),
          String(shippingAddress).trim(),
          String(city).trim(),
          String(postalCode).trim(),
          customer.id
        );
      } else {
        const custResult = db
          .prepare('INSERT INTO customers (full_name, email, phone, address, city, postal_code) VALUES (?, ?, ?, ?, ?, ?)')
          .run(
            String(customerName).trim(),
            normalizedEmail,
            String(customerPhone).trim(),
            String(shippingAddress).trim(),
            String(city).trim(),
            String(postalCode).trim()
          );
        customer = { id: Number(custResult.lastInsertRowid) };
      }

      const orderNumber = generateOrderNumber();
      const orderResult = db
        .prepare(`
          INSERT INTO orders (
            order_number, customer_id, customer_name, customer_email, customer_phone,
            shipping_address, city, postal_code, notes, payment_method, status,
            subtotal, discount_total, shipping_fee, grand_total
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Cash on Delivery', 'Pending', ?, ?, ?, ?)
        `)
        .run(
          orderNumber,
          customer.id,
          String(customerName).trim(),
          normalizedEmail,
          String(customerPhone).trim(),
          String(shippingAddress).trim(),
          String(city).trim(),
          String(postalCode).trim(),
          String(notes).trim(),
          Number(subtotal.toFixed(2)),
          discountTotal,
          shippingFee,
          grandTotal
        );

      const orderId = Number(orderResult.lastInsertRowid);
      const insertItem = db.prepare(`
        INSERT INTO order_items (
          order_id, product_id, product_name, product_sku, product_image,
          color, size_uk, quantity, unit_price, regular_price, line_total
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      for (const item of verifiedItems) {
        insertItem.run(
          orderId,
          item.productId,
          item.productName,
          item.productSku,
          item.productImage,
          item.color,
          item.sizeUk,
          item.quantity,
          item.unitPrice,
          item.regularPrice,
          item.lineTotal
        );
      }

      return {
        id: orderId,
        orderNumber,
        status: 'Pending',
        paymentMethod: 'Cash on Delivery',
        subtotal: Number(subtotal.toFixed(2)),
        discountTotal,
        shippingFee,
        grandTotal,
        customerName: String(customerName).trim(),
        customerEmail: normalizedEmail,
        customerPhone: String(customerPhone).trim(),
        shippingAddress: String(shippingAddress).trim(),
        city: String(city).trim(),
        postalCode: String(postalCode).trim(),
        items: verifiedItems,
      };
    });

    return res.status(201).json({ order });
  } catch (err) {
    return res.status(400).json({ error: err.message || 'Unable to place order.' });
  }
}

export function getOrderByNumber(req, res) {
  const orderNumber = String(req.params.orderNumber || '').trim();
  const order = db.prepare('SELECT * FROM orders WHERE order_number = ?').get(orderNumber);
  if (!order) {
    return res.status(404).json({ error: 'Order not found.' });
  }
  const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(order.id);
  return res.json({
    order: {
      id: order.id,
      orderNumber: order.order_number,
      customerName: order.customer_name,
      customerEmail: order.customer_email,
      customerPhone: order.customer_phone,
      shippingAddress: order.shipping_address,
      city: order.city,
      postalCode: order.postal_code,
      notes: order.notes,
      paymentMethod: order.payment_method,
      status: order.status,
      subtotal: Number(order.subtotal),
      discountTotal: Number(order.discount_total),
      shippingFee: Number(order.shipping_fee),
      grandTotal: Number(order.grand_total),
      createdAt: order.created_at,
      items: items.map((i) => ({
        id: i.id,
        productId: i.product_id,
        productName: i.product_name,
        productSku: i.product_sku,
        productImage: i.product_image,
        color: i.color,
        sizeUk: i.size_uk,
        quantity: i.quantity,
        unitPrice: Number(i.unit_price),
        regularPrice: Number(i.regular_price),
        lineTotal: Number(i.line_total),
      })),
    },
  });
}

export function listOrders(req, res) {
  const { status, search } = req.query;
  const conditions = [];
  const params = [];

  if (status && status !== 'All') {
    conditions.push('o.status = ?');
    params.push(String(status));
  }
  if (search && String(search).trim()) {
    const q = `%${String(search).trim().toLowerCase()}%`;
    conditions.push('(LOWER(o.order_number) LIKE ? OR LOWER(o.customer_name) LIKE ? OR LOWER(o.customer_email) LIKE ? OR LOWER(o.city) LIKE ?)');
    params.push(q, q, q, q);
  }

  const whereSql = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const orders = db
    .prepare(`SELECT o.* FROM orders o ${whereSql} ORDER BY o.created_at DESC, o.id DESC`)
    .all(...params);

  const itemsStmt = db.prepare('SELECT * FROM order_items WHERE order_id = ?');
  const hydrated = orders.map((o) => ({
    id: o.id,
    orderNumber: o.order_number,
    customerName: o.customer_name,
    customerEmail: o.customer_email,
    customerPhone: o.customer_phone,
    shippingAddress: o.shipping_address,
    city: o.city,
    postalCode: o.postal_code,
    notes: o.notes,
    paymentMethod: o.payment_method,
    status: o.status,
    subtotal: Number(o.subtotal),
    discountTotal: Number(o.discount_total),
    shippingFee: Number(o.shipping_fee),
    grandTotal: Number(o.grand_total),
    createdAt: o.created_at,
    updatedAt: o.updated_at,
    items: itemsStmt.all(o.id).map((i) => ({
      id: i.id,
      productId: i.product_id,
      productName: i.product_name,
      productSku: i.product_sku,
      productImage: i.product_image,
      color: i.color,
      sizeUk: i.size_uk,
      quantity: i.quantity,
      unitPrice: Number(i.unit_price),
      lineTotal: Number(i.line_total),
    })),
  }));

  return res.json({ orders: hydrated });
}

export function updateOrderStatus(req, res) {
  const id = Number(req.params.id);
  const status = String(req.body.status || '').trim();
  if (!VALID_STATUSES.has(status)) {
    return res.status(400).json({ error: 'Invalid order status.' });
  }
  const existing = db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Order not found.' });
  }

  db.prepare("UPDATE orders SET status = ?, updated_at = datetime('now') WHERE id = ?").run(status, id);
  return res.json({ ok: true, id, status });
}
