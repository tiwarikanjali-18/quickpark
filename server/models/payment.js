// server/models/payment.js
const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  bookingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking',
    required: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  paymentId: {
    type: String,
    unique: true,
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  currency: {
    type: String,
    default: 'INR'
  },
  paymentMethod: {
    type: String,
    enum: ['Card', 'UPI', 'NetBanking'],
    required: true
  },
  paymentDetails: {
    // For Card payments
    last4Digits: String,
    cardHolder: String,
    
    // For UPI payments
    upiId: String,
    
    // For NetBanking payments
    bankName: String
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'refunded'],
    default: 'pending'
  },
  transactionId: String,
  gateway: {
    type: String,
    default: 'internal'
  },
  gatewayResponse: Object,
  paymentDate: {
    type: Date,
    default: Date.now
  },
  refundAmount: {
    type: Number,
    default: 0
  },
  notes: String
}, {
  timestamps: true,
  collection: 'payments'
});

module.exports = mongoose.model('Payment', paymentSchema);
