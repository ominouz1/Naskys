import express from 'express';
import { authenticate } from '../middleware/authentication.js';
import * as cartController from '../controllers/cartController.js';

const router = express.Router();

// All cart routes require authentication
router.get('/', authenticate, cartController.getCart);
router.post('/add', authenticate, cartController.addToCart);
router.put('/:itemId', authenticate, cartController.updateCartItem);
router.delete('/:itemId', authenticate, cartController.removeFromCart);
router.delete('/', authenticate, cartController.clearCart);

export default router;
