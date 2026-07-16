const Flight = require('../models/Flight');

// @desc    Get all flights
// @route   GET /api/flights
// @access  Private
const getFlights = async (req, res) => {
  try {
    const { from, to, date, status } = req.query;
    let query = {};

    if (from) query['from.city'] = new RegExp(from, 'i');
    if (to) query['to.city'] = new RegExp(to, 'i');
    if (date) {
      const searchDate = new Date(date);
      query.departureDate = {
        $gte: searchDate,
        $lt: new Date(searchDate.setDate(searchDate.getDate() + 1))
      };
    }
    if (status) query.status = status;

    const flights = await Flight.find(query)
      .populate('createdBy', 'name email')
      .sort({ departureDate: 1, departureTime: 1 });

    res.json(flights);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single flight
// @route   GET /api/flights/:id
// @access  Private
const getFlight = async (req, res) => {
  try {
    const flight = await Flight.findById(req.params.id).populate('createdBy', 'name email');
    if (!flight) {
      return res.status(404).json({ message: 'Flight not found' });
    }
    res.json(flight);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new flight
// @route   POST /api/flights
// @access  Private (Admin/Manager)
const createFlight = async (req, res) => {
  try {
    const flightData = {
      ...req.body,
      createdBy: req.user._id,
      seats: {
        ...req.body.seats,
        available: req.body.seats.total
      }
    };

    const flight = await Flight.create(flightData);
    res.status(201).json(flight);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update flight
// @route   PUT /api/flights/:id
// @access  Private (Admin/Manager)
const updateFlight = async (req, res) => {
  try {
    const flight = await Flight.findById(req.params.id);
    if (!flight) {
      return res.status(404).json({ message: 'Flight not found' });
    }

    const updatedFlight = await Flight.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json(updatedFlight);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete flight
// @route   DELETE /api/flights/:id
// @access  Private (Admin)
const deleteFlight = async (req, res) => {
  try {
    const flight = await Flight.findById(req.params.id);
    if (!flight) {
      return res.status(404).json({ message: 'Flight not found' });
    }

    await Flight.findByIdAndDelete(req.params.id);
    res.json({ message: 'Flight removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get flight statistics
// @route   GET /api/flights/stats/overview
// @access  Private (Admin/Manager)
const getFlightStats = async (req, res) => {
  try {
    const totalFlights = await Flight.countDocuments();
    const activeFlights = await Flight.countDocuments({ status: 'scheduled' });
    const cancelledFlights = await Flight.countDocuments({ status: 'cancelled' });
    
    const flightsByAirline = await Flight.aggregate([
      { $group: { _id: '$airline', count: { $sum: 1 } } }
    ]);

    res.json({
      totalFlights,
      activeFlights,
      cancelledFlights,
      flightsByAirline
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getFlights,
  getFlight,
  createFlight,
  updateFlight,
  deleteFlight,
  getFlightStats
};