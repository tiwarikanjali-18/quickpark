const express = require('express');
const router = express.Router();
const Location = require('../models/location');
const Booking = require('../models/booking');

//  GET ALL LOCATIONS WITH REAL-TIME AVAILABILITY
router.get('/', async (req, res) => {
  try {
    console.log('📋 Fetching real-time location availability...');
    
    const locations = await Location.find({ isActive: true }).sort({ area: 1, name: 1 });
    
    // Calculate totals across all locations
    const totals = locations.reduce((acc, location) => {
      Object.keys(location.totalSpots.toObject()).forEach(vehicleType => {
        if (!acc.total[vehicleType]) {
          acc.total[vehicleType] = 0;
          acc.available[vehicleType] = 0;
        }
        acc.total[vehicleType] += location.totalSpots[vehicleType];
        acc.available[vehicleType] += location.availableSpots[vehicleType];
      });
      return acc;
    }, { total: {}, available: {} });
    
    const analytics = {
      totalLocations: locations.length,
      totalSpots: Object.values(totals.total).reduce((sum, count) => sum + count, 0),
      availableSpots: Object.values(totals.available).reduce((sum, count) => sum + count, 0),
      occupiedSpots: Object.values(totals.total).reduce((sum, count) => sum + count, 0) - 
                     Object.values(totals.available).reduce((sum, count) => sum + count, 0),
      utilizationRate: (((Object.values(totals.total).reduce((sum, count) => sum + count, 0) - 
                         Object.values(totals.available).reduce((sum, count) => sum + count, 0)) / 
                        Object.values(totals.total).reduce((sum, count) => sum + count, 0)) * 100).toFixed(1)
    };
    
    res.json({
      success: true,
      locations: locations,
      analytics: analytics
    });
    
  } catch (error) {
    console.error(' Error fetching locations:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch locations' });
  }
});

//  QUICK BOOK SLOT (Admin Interface)
router.post('/quick-book', async (req, res) => {
  try {
    const { locationId, vehicleType, customerName, customerPhone, vehicleNumber, duration = 2 } = req.body;
    
    const location = await Location.findOne({ locationId });
    if (!location) {
      return res.status(404).json({ success: false, message: 'Location not found' });
    }
    
    // Check availability
    if (location.availableSpots[vehicleType] <= 0) {
      return res.status(400).json({ 
        success: false, 
        message: `No ${vehicleType} spots available at ${location.name}` 
      });
    }
    
    //  DECREMENT AVAILABLE SPOTS
    location.availableSpots[vehicleType] -= 1;
    location.lastUpdated = new Date();
    await location.save();
    
    // Create a quick booking record (using your existing booking model)
    const booking = new Booking({
      userId: new mongoose.Types.ObjectId(), // Generate temporary ObjectId for walk-in
      location: location.name,
      locationId: location.locationId,
      locationName: location.name,
      vehicleType,
      date: new Date().toISOString().split('T')[0],
      timeFrom: new Date().toTimeString().split(' ')[0].substring(0, 5),
      timeTo: new Date(Date.now() + duration * 60 * 60 * 1000).toTimeString().split(' ')[0].substring(0, 5),
      totalCost: location.pricing[vehicleType] * duration,
      hourlyRate: location.pricing[vehicleType],
      durationHours: duration,
      status: 'active',
      valet: false,
      // Store customer info in valet section for admin bookings
      valetInfo: {
        driverName: customerName,
        contactNumber: customerPhone,
        carNumber: vehicleNumber,
        specialInstructions: 'Admin quick booking'
      }
    });
    
    await booking.save();
    
    console.log(`🚗 ${vehicleType} booked at ${location.name} for ${customerName} (${location.availableSpots[vehicleType]} spots left)`);
    
    res.json({
      success: true,
      message: 'Slot booked successfully!',
      booking: booking,
      totalCost: location.pricing[vehicleType] * duration,
      remainingSlots: location.availableSpots[vehicleType]
    });
    
  } catch (error) {
    console.error(' Error booking slot:', error);
    res.status(500).json({ success: false, message: 'Failed to book slot' });
  }
});

//  RELEASE SLOT (Admin Interface)
router.post('/release/:bookingId', async (req, res) => {
  try {
    const { bookingId } = req.params;
    
    const booking = await Booking.findById(bookingId);
    if (!booking || booking.status === 'completed') {
      return res.status(404).json({ success: false, message: 'Active booking not found' });
    }
    
    const location = await Location.findOne({ locationId: booking.locationId });
    if (!location) {
      return res.status(404).json({ success: false, message: 'Location not found' });
    }
    
    //  INCREMENT AVAILABLE SPOTS
    location.availableSpots[booking.vehicleType] += 1;
    location.totalRevenue += booking.totalCost;
    location.lastUpdated = new Date();
    await location.save();
    
    // Mark booking as completed
    booking.status = 'completed';
    await booking.save();
    
    console.log(` ${booking.vehicleType} released at ${location.name} (Revenue: ₹${booking.totalCost})`);
    
    res.json({
      success: true,
      message: 'Slot released successfully!',
      revenue: booking.totalCost,
      availableSlots: location.availableSpots[booking.vehicleType]
    });
    
  } catch (error) {
    console.error(' Error releasing slot:', error);
    res.status(500).json({ success: false, message: 'Failed to release slot' });
  }
});

//  GET ACTIVE BOOKINGS (Admin Interface)
router.get('/active-bookings', async (req, res) => {
  try {
    const { locationId, vehicleType } = req.query;
    
    let filter = { status: 'active' };
    if (locationId) filter.locationId = locationId;
    if (vehicleType) filter.vehicleType = vehicleType;
    
    const bookings = await Booking.find(filter)
      .sort({ createdAt: -1 })
      .limit(50);
    
    res.json({
      success: true,
      bookings: bookings
    });
    
  } catch (error) {
    console.error(' Error fetching active bookings:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch bookings' });
  }
});

module.exports = router;
