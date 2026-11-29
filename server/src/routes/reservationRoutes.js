const express = require('express');
const router = express.Router();
const {
  createReservation,
  getReservations,
  updateReservationStatus
} = require('../controllers/reservationController');
const { protect, optionalAuth, adminOnly } = require('../middlewares/authMiddleware');

// Book table (guest or registered user)
router.post('/', optionalAuth, createReservation);

// View reservations (admin sees all, customer sees own)
router.get('/', protect, getReservations);

// Update status (admin only)
router.patch('/:id/status', protect, adminOnly, updateReservationStatus);

module.exports = router;
