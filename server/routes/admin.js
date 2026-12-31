import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { requireAdmin } from '../middleware/auth.js';
import { uploadImages } from '../middleware/upload.js';
import { login, logout, me, changePassword } from '../controllers/authController.js';
import {
  listProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  uploadProductImages,
  updateVariantStock,
} from '../controllers/productController.js';
import { listCategories, createCategory, updateCategory, deleteCategory } from '../controllers/categoryController.js';
import { listOrders, updateOrderStatus } from '../controllers/orderController.js';
import {
  getAnalytics,
  listCustomers,
  listReviews,
  updateReview,
  deleteReview,
  getSettings,
  updateSettings,
  getInventory,
} from '../controllers/adminController.js';

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many login attempts. Please wait a few minutes.' },
});

router.post('/auth/login', loginLimiter, login);
router.post('/auth/logout', logout);
router.get('/auth/me', me);

// All routes below require authenticated admin session
router.use(requireAdmin);

router.post('/auth/change-password', changePassword);
router.get('/analytics', getAnalytics);

router.get('/products', listProducts);
router.post('/products', createProduct);
router.put('/products/:id', updateProduct);
router.delete('/products/:id', deleteProduct);
router.post('/products/upload', uploadImages.array('images', 8), uploadProductImages);
router.patch('/products/:id/stock', updateVariantStock);

router.get('/categories', listCategories);
router.post('/categories', createCategory);
router.put('/categories/:id', updateCategory);
router.delete('/categories/:id', deleteCategory);

router.get('/orders', listOrders);
router.patch('/orders/:id/status', updateOrderStatus);

router.get('/inventory', getInventory);
router.get('/customers', listCustomers);

router.get('/reviews', listReviews);
router.patch('/reviews/:id', updateReview);
router.delete('/reviews/:id', deleteReview);

router.get('/settings', getSettings);
router.put('/settings', updateSettings);

export default router;
