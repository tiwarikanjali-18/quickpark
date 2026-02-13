const express = require("express");
const router = express.Router();
const Booking = require("../models/booking");
const Location = require("../models/location");
const mongoose = require('mongoose');
// server/routes/booking.js - COMPLETE WORKING VERSION
// Add this to the TOP of your booking routes file
router.get('/debug', async (req, res) => {
  console.log('📋 Debug route hit');
  
  try {
    // Check database connection
    console.log('🔍 Mongoose connection state:', mongoose.connection.readyState);
    
    // Get latest bookings
    const latestBookings = await Booking.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();
    
    console.log('📋 Latest 5 bookings:', latestBookings);
    
    // Get collections info
    const collections = await mongoose.connection.db.listCollections().toArray();
    const collectionNames = collections.map(c => c.name);
    
    // ...inside router.post('/book', ...)

res.json({
  success: true,
  message: 'Booking created and verified successfully',
  booking: {
    _id: savedBooking._id,
    locationName: savedBooking.location,
    vehicleType: savedBooking.vehicleType,
    date: savedBooking.date,
    timeFrom: savedBooking.timeFrom,
    timeTo: savedBooking.timeTo,
    totalCost: savedBooking.totalCost,
    status: savedBooking.status,
    recurring: savedBooking.recurring,
recurringType: savedBooking.recurringType    // <-- fixed!
  }
});
    
  } catch (error) {
    console.error(' Debug error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

router.post('/book', async (req, res) => {
  console.log('📝 Booking request received:', req.body);
  
  try {
    // Check database connection first
    if (mongoose.connection.readyState !== 1) {
      console.error(' Database not connected. State:', mongoose.connection.readyState);
      return res.status(503).json({
        success: false,
        message: 'Database connection unavailable'
      });
    }

const { locationId, vehicleType, date, timeFrom, timeTo, userId, userDetails, recurring, recurringType } = req.body;    
    // Enhanced validation
    const missing = [];
    if (!locationId) missing.push('locationId');
    if (!vehicleType) missing.push('vehicleType');
    if (!date) missing.push('date');
    if (!timeFrom) missing.push('timeFrom');
    if (!timeTo) missing.push('timeTo');
    
    if (missing.length > 0) {
      console.log(' Missing fields:', missing);
      return res.status(400).json({ 
        success: false, 
        message: `Missing required fields: ${missing.join(', ')}` 
      });
    }

    // Create userId
    let validUserId;
    try {
      validUserId = mongoose.Types.ObjectId.isValid(userId) 
        ? new mongoose.Types.ObjectId(userId) 
        : new mongoose.Types.ObjectId();
    } catch (error) {
      validUserId = new mongoose.Types.ObjectId();
    }
    
    console.log(' Valid userId created:', validUserId);

    // Find location
    const location = await Location.findOne({ locationId });
    if (!location) {
      console.log(' Location not found:', locationId);
      return res.status(404).json({ success: false, message: 'Location not found' });
    }
    
    console.log(' Location found:', location.name);

    // Calculate duration and pricing
    const calculateDuration = (timeFrom, timeTo) => {
      const [fromHour, fromMin] = timeFrom.split(':').map(Number);
      const [toHour, toMin] = timeTo.split(':').map(Number);
      const fromMinutes = fromHour * 60 + fromMin;
      const toMinutes = toHour * 60 + toMin;
      return Math.max(1, Math.ceil((toMinutes - fromMinutes) / 60));
    };

    const durationHours = calculateDuration(timeFrom, timeTo);
    const hourlyRate = location.pricing?.[vehicleType] || 50;
    const baseCost = hourlyRate * durationHours;

    // Create booking data with ALL required fields
    const bookingData = {
      userId: validUserId,
      location: location.name,
      locationId: location.locationId,
      vehicleType,
      date,
      timeFrom,
      timeTo,
      totalCost: baseCost,
      durationHours,
      hourlyRate,
      baseCost,
      status: 'confirmed',
      valet: false,
      valetFee: 0,
      recurring: !!recurring,
      recurringType: recurringType || 'weekly',
      recurringDiscount: 0,
      locationName: location.name,
      valetStatus: 'pending',
      paymentStatus: 'unpaid'
    };

    console.log('📝 Creating booking with data:', bookingData);

    // Create booking instance
    const booking = new Booking(bookingData);
    console.log('📝 Booking instance created, isNew:', booking.isNew);
    
    // Sync validation
    const validationError = booking.validateSync();
    if (validationError) {
      console.error(' Validation failed:', validationError.errors);
      const errors = Object.values(validationError.errors).map(err => ({
        field: err.path,
        message: err.message,
        value: err.value
      }));
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors
      });
    }
    
    console.log(' Validation passed');

    // Save with verification
    console.log('💾 Attempting save...');
    const savedBooking = await booking.save();
    console.log(' Save completed, returned doc:', savedBooking._id);
    console.log('🔍 isNew after save:', savedBooking.isNew);

    // CRITICAL: Verify the document actually exists in database
    console.log('🔍 Verifying save by querying database...');
    const verifyBooking = await Booking.findById(savedBooking._id);
    
    if (!verifyBooking) {
      console.error(' CRITICAL: Document NOT found in database after save!');
      return res.status(500).json({
        success: false,
        message: 'Save verification failed - document not persisted'
      });
    }
    
    console.log(' VERIFICATION SUCCESS: Document exists in database');
    console.log('📋 Verified document details:', {
      id: verifyBooking._id,
      location: verifyBooking.location,
      cost: verifyBooking.totalCost,
      createdAt: verifyBooking.createdAt
    });

    res.json({
  success: true,
  message: 'Booking created and verified successfully',
  booking: {
    _id: savedBooking._id,
    locationName: savedBooking.location,
    vehicleType: savedBooking.vehicleType,
    date: savedBooking.date,
    timeFrom: savedBooking.timeFrom,
    timeTo: savedBooking.timeTo,
    totalCost: savedBooking.totalCost,
    status: savedBooking.status,
    recurring: savedBooking.recurring,
    recurringType: savedBooking.recurringType // <-- fix here
  }
});

  } catch (error) {
    console.error(' Detailed booking error:', {
      name: error.name,
      message: error.message,
      code: error.code,
      stack: error.stack
    });
    
    res.status(500).json({ 
      success: false, 
      message: 'Booking creation failed: ' + error.message,
      errorType: error.name
    });
  }
});
// POST /api/booking/updateValet
router.post('/updateValet', async (req, res) => {
  try {
    const { bookingId, valetInfo, pricing } = req.body;

    if (!bookingId) return res.status(400).json({ success: false, message: 'Missing bookingId' });
    if (!valetInfo) return res.status(400).json({ success: false, message: 'Missing valetInfo' });
    if (!pricing) return res.status(400).json({ success: false, message: 'Missing pricing' });

    const booking = await Booking.findById(bookingId);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

    // Update valet info with booking details for reference
    booking.valetInfo = {
      ...valetInfo,
      bookingDetails: {
        location: booking.location,
        vehicleType: booking.vehicleType,
        date: booking.date,
        timeFrom: booking.timeFrom,
        timeTo: booking.timeTo,
      }
    };

    // Update pricing and flags
    booking.baseCost = pricing.baseCost || booking.baseCost;
    booking.valetFee = pricing.valetService || booking.valetFee;
    booking.totalCost = pricing.totalCost || booking.totalCost;
    booking.valet = true;

    booking.markModified('valetInfo');
    booking.markModified('baseCost');
    booking.markModified('valetFee');
    booking.markModified('totalCost');
    booking.markModified('valet');

    await booking.save();

    res.json({
      success: true,
      message: 'Valet info and pricing updated successfully',
      booking
    });
  } catch (error) {
    console.error('Error updating valet info:', error);
    res.status(500).json({ success: false, message: 'Failed to update valet info', error: error.message });
  }
});
// GET /api/booking/:userId - get bookings for a user
router.get('/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(userId))
      return res.status(400).json({ success: false, message: 'Invalid user ID' });

    const bookings = await Booking.find({ userId }).sort({ createdAt: -1 }).limit(50);

    res.json({ success: true, bookings });
  } catch (err) {
    console.error('Error fetching user bookings:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch user bookings' });
  }
});
// GET /api/booking/scan/:bookingId - fetch booking and payment details
router.get('/scan/:bookingId', async (req, res) => {
  try {
    const { bookingId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(bookingId))
      return res.status(400).json({ success: false, message: 'Invalid booking ID' });

    const booking = await Booking.findById(bookingId).lean();
    if (!booking)
      return res.status(404).json({ success: false, message: 'Booking not found' });

    const payment = await Payment.findOne({ bookingId: booking._id, status: 'completed' })
      .sort({ paymentDate: -1 })
      .lean();

    res.json({ success: true, booking, payment });
  } catch (error) {
    console.error('Error fetching booking/payment for scan:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// In your routes/booking.js - ADD THIS TEST ROUTE:
router.post('/test', (req, res) => {
  console.log('🧪 Test route hit successfully');
  res.json({ 
    success: true, 
    message: 'Booking route is working!',
    body: req.body,
    timestamp: new Date()
  });
});



module.exports = router;
