import express from 'express';
import { authenticate, authorize } from '../middleware/authentication.js';
import * as orderController from '../controllers/orderController.js';

const router = express.Router();

// Customer routes
router.post('/', authenticate, orderController.createOrder);
router.get('/', authenticate, orderController.getMyOrders);
router.get('/:id', authenticate, orderController.getOrderById);
router.put('/:id/cancel', authenticate, orderController.cancelOrder);

// Admin routes
router.get('/', authenticate, authorize('admin', 'staff'), orderController.getAllOrders);
router.put('/:id/status', authenticate, authorize('admin', 'staff'), orderController.updateOrderStatus);

export default router;
