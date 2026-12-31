import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { listProducts, getFilterMeta, getProductBySlugOrId } from '../controllers/productController.js';
import { listCategories } from '../controllers/categoryController.js';
import { createOrder, getOrderByNumber } from '../controllers/orderController.js';
import { listReviews, createReview, subscribeNewsletter, getSettings } from '../controllers/adminController.js';

const router = Router();

const writeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please try again shortly.' },
});

router.get('/health', (_req, res) => res.json({ status: 'ok', brand: 'STRYDE' }));
router.get('/products/meta', getFilterMeta);
router.get('/products', listProducts);
router.get('/products/:slugOrId', getProductBySlugOrId);
router.get('/categories', listCategories);
router.get('/reviews', listReviews);
router.post('/reviews', writeLimiter, createReview);
router.post('/orders', writeLimiter, createOrder);
router.get('/orders/:orderNumber', getOrderByNumber);
router.post('/newsletter', writeLimiter, subscribeNewsletter);
router.get('/settings/public', getSettings);

export default router;
