const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  location: { type: String, required: true },
  locationId: { type: String, required: true },
  vehicleType: { 
    type: String, 
    required: true,
    enum: ['Car', 'Bike', 'Scooter', 'SUV', 'Electric']
  },
  date: { type: String, required: true },
  timeFrom: { type: String, required: true },
  timeTo: { type: String, required: true },
  totalCost: { type: Number, required: true },
  status: { 
    type: String, 
    enum: ['pending', 'confirmed', 'active', 'completed', 'cancelled'], 
    default: 'confirmed' 
  },
  
  // Required calculated fields
  durationHours: { type: Number, required: true },
  hourlyRate: { type: Number, required: true },
  baseCost: { type: Number, required: true },
  
  // Optional fields with defaults
  valet: { type: Boolean, default: false },
  valetFee: { type: Number, default: 0 },
  recurring: { type: Boolean, default: false },
  recurringType: { type: String, default: 'weekly' },
  recurringDiscount: { type: Number, default: 0 },
  locationName: String,
  floor: String,
  valetStatus: { type: String, default: 'pending' },
  
  // Payment fields
  paymentId: { type: String, default: null },
  paymentStatus: {
    type: String,
    enum: ['unpaid', 'processing', 'paid', 'failed'],
    default: 'unpaid'
  },
  
  // Nested objects
  valetInfo: {
    bookingDetails: {
      location: String,
      vehicleType: String,
      date: String,
      timeFrom: String,
      timeTo: String
    },
    carNumber: String,
    carModel: String,
    carColor: String,
    driverName: String,
    contactNumber: String,
    alternateNumber: String,
    dropoffTime: String,
    pickupTime: String,
    specialInstructions: String
  }
}, { 
  timestamps: true,
  collection: 'bookings'
});

module.exports = mongoose.model('Booking', bookingSchema);
