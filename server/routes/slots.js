const express = require('express');
const router = express.Router();
const Slot = require('../models/slot');

//  CLEAN GET ROUTE WITHOUT PROBLEMATIC POPULATE
router.get('/', async (req, res) => {
  try {
    console.log('📋 Fetching slots without populate issues...');
    
    const slots = await Slot.find({ isActive: true })
      .sort({ date: 1, startTime: 1 })
      .limit(100);  // Limit for performance
    
    const analytics = {
      totalSlots: await Slot.countDocuments({ isActive: true }),
      availableSlots: 0,  // Calculate as needed
      totalBookings: 0,
      totalRevenue: 0
    };
    
    res.json({
      success: true,
      slots: slots,
      analytics: analytics
    });
    
  } catch (error) {
    console.error(' Error fetching slots:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch slots' 
    });
  }
});

//  BATCH CREATE ROUTE
router.post('/batch', async (req, res) => {
  try {
    const { slots } = req.body;
    console.log(`📝 Creating ${slots?.length || 0} slots...`);
    
    if (!slots || slots.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No slots provided'
      });
    }
    
    // Create slots without problematic fields
    const slotsToCreate = slots.map(slot => ({
      locationId: slot.locationId,
      locationName: slot.locationName,
      date: slot.date,
      startTime: slot.startTime,
      endTime: slot.endTime,
      vehicleType: slot.vehicleType,
      totalCapacity: slot.maxCapacity || slot.totalCapacity || 10,
      currentBookings: 0,
      price: slot.price,
      isActive: true,
      bookings: [],
      createdAt: new Date(),
      updatedAt: new Date()
    }));
    
    const createdSlots = await Slot.insertMany(slotsToCreate);
    
    console.log(` Successfully created ${createdSlots.length} slots`);
    
    res.json({
      success: true,
      message: `Successfully created ${createdSlots.length} slots`,
      count: createdSlots.length
    });
    
  } catch (error) {
    console.error(' Error creating slots:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to create slots',
      error: error.message 
    });
  }
});

module.exports = router;
