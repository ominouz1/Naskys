import express from 'express';
import { authenticate, authorize } from '../middleware/authentication.js';
import * as adminController from '../controllers/adminController.js';

const router = express.Router();

// All admin routes require admin authentication
const adminAuth = [authenticate, authorize('admin')];

// Dashboard
router.get('/dashboard', ...adminAuth, adminController.getDashboard);

// Products Management
router.get('/products', ...adminAuth, adminController.getAllProducts);
router.post('/products', ...adminAuth, adminController.createProduct);
router.put('/products/:id', ...adminAuth, adminController.updateProduct);
router.delete('/products/:id', ...adminAuth, adminController.deleteProduct);

// Categories Management
router.get('/categories', ...adminAuth, adminController.getAllCategories);
router.post('/categories', ...adminAuth, adminController.createCategory);
router.put('/categories/:id', ...adminAuth, adminController.updateCategory);
router.delete('/categories/:id', ...adminAuth, adminController.deleteCategory);

// Inventory Management
router.get('/inventory', ...adminAuth, adminController.getInventory);
router.put('/inventory/:productId', ...adminAuth, adminController.updateInventory);

// Orders Management
router.get('/orders', ...adminAuth, adminController.getAllOrders);
router.put('/orders/:id/status', ...adminAuth, adminController.updateOrderStatus);

// Reports
router.get('/reports/sales', ...adminAuth, adminController.getSalesReport);
router.get('/reports/products', ...adminAuth, adminController.getProductReport);
router.get('/reports/revenue', ...adminAuth, adminController.getRevenueReport);

// Users Management
router.get('/users', ...adminAuth, adminController.getAllUsers);
router.put('/users/:id/role', ...adminAuth, adminController.updateUserRole);

export default router;
