const express = require('express');
const router = express.Router();
const {
  createOrder,
  getOrders,
  getOrderById,
  updateOrderStatus
} = require('../controllers/orderController');
const { protect, optionalAuth, adminOnly } = require('../middlewares/authMiddleware');

// Create order (works for both logged in users and guests)
router.post('/', optionalAuth, createOrder);

// Get orders (admin sees all, customer sees own)
router.get('/', protect, getOrders);
router.get('/:id', optionalAuth, getOrderById);

// Update status (admin only)
router.patch('/:id/status', protect, adminOnly, updateOrderStatus);

module.exports = router;
