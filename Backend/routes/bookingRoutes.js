const express = require('express');
const router = express.Router();
const {
  getBookings,
  getBooking,
  createBooking,
  updateBookingStatus,
  cancelBooking,
  getBookingStats
} = require('../controllers/bookingController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', protect, getBookings);
router.get('/stats/overview', protect, authorize('admin', 'manager'), getBookingStats);
router.get('/:id', protect, getBooking);
router.post('/', protect, createBooking);
router.put('/:id/status', protect, authorize('admin', 'manager'), updateBookingStatus);
router.put('/:id/cancel', protect, cancelBooking);

module.exports = router;