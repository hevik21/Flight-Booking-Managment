const mongoose = require('mongoose');

const flightSchema = new mongoose.Schema({
  flightNumber: {
    type: String,
    required: [true, 'Flight number is required'],
    unique: true,
    uppercase: true,
    trim: true
  },
  airline: {
    type: String,
    required: [true, 'Airline name is required'],
    trim: true
  },
  from: {
    city: { type: String, required: true },
    airport: { type: String, required: true },
    code: { type: String, required: true }
  },
  to: {
    city: { type: String, required: true },
    airport: { type: String, required: true },
    code: { type: String, required: true }
  },
  departureDate: {
    type: Date,
    required: true
  },
  arrivalDate: {
    type: Date,
    required: true
  },
  departureTime: {
    type: String,
    required: true
  },
  arrivalTime: {
    type: String,
    required: true
  },
  seats: {
    total: { type: Number, required: true },
    available: { type: Number, required: true },
    booked: { type: Number, default: 0 }
  },
  price: {
    economy: { type: Number, required: true },
    business: { type: Number, required: true },
    firstClass: { type: Number, required: true }
  },
  status: {
    type: String,
    enum: ['scheduled', 'delayed', 'cancelled', 'completed'],
    default: 'scheduled'
  },
  class: {
    type: String,
    enum: ['economy', 'business', 'firstClass'],
    default: 'economy'
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Flight', flightSchema);