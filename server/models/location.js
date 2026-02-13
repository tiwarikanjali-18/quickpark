const mongoose = require('mongoose');

const GeoLocationSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['Point'],
    required: true,
    default: 'Point'
  },
  coordinates: {
    type: [Number],
    required: true
  }
});

const LocationSchema = new mongoose.Schema({
  locationId: {
    type: String,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true
  },
  area: {
    type: String,
    required: true,
    enum: ['Andheri', 'Juhu', 'Vile Parle']
  },
  address: {
    type: String,
    required: true
  },
  location: {
    type: GeoLocationSchema,
    index: '2dsphere',
    required: true
  },
  totalSpots: {
    Car: { type: Number, default: 0 },
    Bike: { type: Number, default: 0 },
    Scooter: { type: Number, default: 0 },
    SUV: { type: Number, default: 0 },
    Electric: { type: Number, default: 0 }
  },
  availableSpots: {
    Car: { type: Number, default: 0 },
    Bike: { type: Number, default: 0 },
    Scooter: { type: Number, default: 0 },
    SUV: { type: Number, default: 0 },
    Electric: { type: Number, default: 0 }
  },
  pricing: {
    Car: { type: Number, required: true },
    Bike: { type: Number, required: true },
    Scooter: { type: Number, required: true },
    SUV: { type: Number, required: true },
    Electric: { type: Number, required: true }
  },
  amenities: [{
    type: String,
    enum: [
      'CCTV', 'Security Guard', 'Valet Service', '24/7 Access', 
      'Covered Parking', 'Beach Access', 'Metro Connectivity', 
      'Shopping Mall', 'Theatre Access', 'Market Access', 
      'Railway Connectivity', 'Residential Area'
    ]
  }],
  operatingHours: {
    start: { type: String, default: '06:00' },
    end: { type: String, default: '23:00' }
  },
  contactInfo: {
    phone: String,
    email: String,
    manager: String
  },
  isActive: {
    type: Boolean,
    default: true
  },
  peakHours: [{
    start: String,
    end: String,
    multiplier: { type: Number, default: 1.5 }
  }],
  rating: {
    type: Number,
    default: 4.0,
    min: 1,
    max: 5
  },
  reviews: {
    type: Number,
    default: 0
  },
  floors: [{
    type: String,
    default: ['Ground Floor']
  }],
  totalRevenue: {
    type: Number,
    default: 0
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
LocationSchema.index({ location: '2dsphere' });
LocationSchema.index({ area: 1 });
LocationSchema.index({ locationId: 1 });

// Virtual fields
LocationSchema.virtual('occupancyRate').get(function() {
  const totalCapacity = Object.values(this.totalSpots).reduce((a, b) => a + b, 0);
  const totalAvailable = Object.values(this.availableSpots).reduce((a, b) => a + b, 0);
  return totalCapacity > 0 ? Math.round(((totalCapacity - totalAvailable) / totalCapacity) * 100) : 0;
});

LocationSchema.virtual('totalCapacity').get(function() {
  return Object.values(this.totalSpots).reduce((a, b) => a + b, 0);
});

module.exports = mongoose.model('Location', LocationSchema);
