
const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  userName: String,
  bookedAt: { type: Date, default: Date.now },
  status: { type: String, enum: ['active', 'cancelled'], default: 'active' }
}, { _id: true });

const slotSchema = new mongoose.Schema({
  locationId: { type: String, required: true },
  locationName: { type: String, required: true },
  date: { type: String, required: true }, // YYYY-MM-DD
  startTime: { type: String, required: true }, // HH:mm
  endTime: { type: String, required: true }, // HH:mm
  vehicleType: { type: String, enum: ['Car', 'Bike', 'Scooter', 'Electric', 'SUV'], required: true },
  totalCapacity: { type: Number, required: true },
  // Remove currentBookings from stored fields
  bookings: [bookingSchema],
  price: { type: Number, required: true },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Virtual for active bookings count
slotSchema.virtual('activeBookingsCount').get(function() {
  if (!this.bookings) return 0;
  return this.bookings.filter(b => b.status === 'active').length;
});

// Virtual for available spots
slotSchema.virtual('availableSpots').get(function() {
  return this.totalCapacity - this.activeBookingsCount;
});

// Virtual for utilization
slotSchema.virtual('utilizationRate').get(function() {
  if(this.totalCapacity === 0) return 0;
  return ((this.activeBookingsCount / this.totalCapacity) * 100).toFixed(1);
});

// Enable virtuals in JSON output
slotSchema.set('toJSON', { virtuals: true });
slotSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Slot', slotSchema);
