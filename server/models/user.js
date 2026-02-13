// server/models/user.js
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  phoneNumber: {
    type: String,
    required: false
  },
  password: {
    type: String,
    required: true
  },
  name: {
    type: String,
    required: false
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'suspended', 'deactivated'],
    default: 'active'
  },
  lastLogin: {
    type: Date,
    default: Date.now
  },
  adminNotes: {
    type: String
  },
  profilePicture: {
    type: String
  }
}, {
  timestamps: true // This adds createdAt and updatedAt automatically
});

module.exports = mongoose.model('User', userSchema);
