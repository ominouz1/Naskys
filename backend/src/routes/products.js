import express from 'express';
import { authenticate, authorize } from '../middleware/authentication.js';
import * as productController from '../controllers/productController.js';

const router = express.Router();

// Public routes
router.get('/', productController.getAllProducts);
router.get('/:id', productController.getProductById);
router.get('/category/:categoryId', productController.getProductsByCategory);
router.get('/:id/reviews', productController.getProductReviews);

// Protected routes - Customer
router.post('/:id/reviews', authenticate, productController.addReview);

// Protected routes - Admin
router.post('/', authenticate, authorize('admin'), productController.createProduct);
router.put('/:id', authenticate, authorize('admin'), productController.updateProduct);
router.delete('/:id', authenticate, authorize('admin'), productController.deleteProduct);

export default router;
