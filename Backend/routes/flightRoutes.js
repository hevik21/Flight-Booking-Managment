const express = require('express');
const router = express.Router();
const {
  getFlights,
  getFlight,
  createFlight,
  updateFlight,
  deleteFlight,
  getFlightStats
} = require('../controllers/flightController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', protect, getFlights);
router.get('/stats/overview', protect, authorize('admin', 'manager'), getFlightStats);
router.get('/:id', protect, getFlight);
router.post('/', protect, authorize('admin', 'manager'), createFlight);
router.put('/:id', protect, authorize('admin', 'manager'), updateFlight);
router.delete('/:id', protect, authorize('admin'), deleteFlight);

module.exports = router;