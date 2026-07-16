const Booking = require('../models/Booking');
const Flight = require('../models/Flight');

// @desc    Get all bookings
// @route   GET /api/bookings
// @access  Private
const getBookings = async (req, res) => {
  try {
    let query = {};
    
    // If employee, only show their bookings
    if (req.user.role === 'employee') {
      query.user = req.user._id;
    }
    // If manager, show bookings from their department
    else if (req.user.role === 'manager') {
      // This would need population to check department
      query = {};
    }

    const bookings = await Booking.find(query)
      .populate('user', 'name email department')
      .populate('flight', 'flightNumber airline from to departureDate departureTime')
      .populate('approvedBy', 'name')
      .sort({ bookingDate: -1 });

    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single booking
// @route   GET /api/bookings/:id
// @access  Private
const getBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('user', 'name email department')
      .populate('flight')
      .populate('approvedBy', 'name');

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check if user owns this booking or is admin/manager
    if (req.user.role === 'employee' && booking.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.json(booking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create booking
// @route   POST /api/bookings
// @access  Private
const createBooking = async (req, res) => {
  try {
    const { flightId, passengers, travelClass, purpose, travelDate, notes } = req.body;

    // Check flight availability
    const flight = await Flight.findById(flightId);
    if (!flight) {
      return res.status(404).json({ message: 'Flight not found' });
    }

    if (flight.seats.available < passengers.length) {
      return res.status(400).json({ message: 'Not enough seats available' });
    }

    // Calculate total amount
    const pricePerPerson = flight.price[travelClass];
    const totalAmount = pricePerPerson * passengers.length;

    // Create booking
    const booking = await Booking.create({
      user: req.user._id,
      flight: flightId,
      passengers,
      travelClass,
      totalAmount,
      travelDate,
      purpose,
      notes,
      // Auto-approve for managers and admins, pending for employees
      approvalStatus: ['manager', 'admin'].includes(req.user.role) ? 'approved' : 'pending'
    });

    // Update flight seats
    flight.seats.available -= passengers.length;
    flight.seats.booked += passengers.length;
    await flight.save();

    res.status(201).json(booking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update booking status (approve/reject)
// @route   PUT /api/bookings/:id/status
// @access  Private (Manager/Admin)
const updateBookingStatus = async (req, res) => {
  try {
    const { approvalStatus } = req.body;
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    booking.approvalStatus = approvalStatus;
    booking.approvedBy = req.user._id;
    
    if (approvalStatus === 'approved') {
      booking.status = 'confirmed';
      booking.paymentStatus = 'paid';
    } else if (approvalStatus === 'rejected') {
      booking.status = 'cancelled';
      // Return seats to flight
      const flight = await Flight.findById(booking.flight);
      flight.seats.available += booking.passengers.length;
      flight.seats.booked -= booking.passengers.length;
      await flight.save();
    }

    await booking.save();
    res.json(booking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Cancel booking
// @route   PUT /api/bookings/:id/cancel
// @access  Private
const cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check ownership
    if (req.user.role === 'employee' && booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({ message: 'Booking already cancelled' });
    }

    // Return seats
    const flight = await Flight.findById(booking.flight);
    flight.seats.available += booking.passengers.length;
    flight.seats.booked -= booking.passengers.length;
    await flight.save();

    booking.status = 'cancelled';
    booking.approvalStatus = 'rejected';
    await booking.save();

    res.json({ message: 'Booking cancelled successfully', booking });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get booking statistics
// @route   GET /api/bookings/stats/overview
// @access  Private (Admin/Manager)
const getBookingStats = async (req, res) => {
  try {
    const totalBookings = await Booking.countDocuments();
    const pendingApprovals = await Booking.countDocuments({ approvalStatus: 'pending' });
    const confirmedBookings = await Booking.countDocuments({ status: 'confirmed' });
    const cancelledBookings = await Booking.countDocuments({ status: 'cancelled' });
    
    const revenueData = await Booking.aggregate([
      { $match: { status: 'confirmed' } },
      { $group: { _id: null, totalRevenue: { $sum: '$totalAmount' } } }
    ]);

    const bookingsByPurpose = await Booking.aggregate([
      { $group: { _id: '$purpose', count: { $sum: 1 } } }
    ]);

    res.json({
      totalBookings,
      pendingApprovals,
      confirmedBookings,
      cancelledBookings,
      totalRevenue: revenueData[0]?.totalRevenue || 0,
      bookingsByPurpose
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getBookings,
  getBooking,
  createBooking,
  updateBookingStatus,
  cancelBooking,
  getBookingStats
};