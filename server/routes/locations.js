

//  ADD THIS ROUTE - Get all locations (what SlotManagement needs)
const express = require("express");
const router = express.Router();
const Location = require("../models/location");

//  ADD THIS ROUTE - Get ALL locations (what SlotManagement needs)
router.get('/', async (req, res) => {
  try {
    console.log('🔍 Fetching ALL locations...');
    
    const locations = await Location.find({ 
      isActive: true 
    }).sort({ area: 1, name: 1 });
    
    console.log(`📋 Found ${locations.length} total locations`);
    
    if (locations.length === 0) {
      return res.status(404).json({
        success: false,
        message: `No active locations found`,
        locations: []
      });
    }
    
    // Return as simple array for SlotManagement
    res.json(locations);
    
  } catch (error) {
    console.error(` Error fetching all locations:`, error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch locations',
      message: error.message,
      locations: []
    });
  }
});


//  EXISTING ROUTE: GET locations by area - Keep this for your booking component
router.get('/area/:area', async (req, res) => {
  try {
    const { area } = req.params;
    console.log(`🔍 Fetching locations for area: ${area}`);
    
    const locations = await Location.find({ 
      area: area,
      isActive: true 
    }).sort({ name: 1 });
    
    console.log(`📋 Found ${locations.length} locations in ${area}`);
    
    if (locations.length === 0) {
      return res.status(404).json({
        success: false,
        message: `No active locations found in ${area}`,
        locations: []
      });
    }
    
    // Transform data to match frontend expectations
    const transformedLocations = locations.map(location => {
      const loc = location.toObject();
      
      return {
        id: loc.locationId, // Frontend expects 'id'
        locationId: loc.locationId,
        _id: loc._id,
        name: loc.name,
        area: loc.area,
        address: loc.address,
        pricing: loc.pricing,
        availableSpots: loc.availableSpots,
        totalSpots: loc.totalSpots,
        amenities: loc.amenities,
        operatingHours: loc.operatingHours,
        rating: 4.5, // Add if missing in schema
        reviews: Math.floor(Math.random() * 100) + 20,
        floors: ['Ground Floor', 'First Floor']
      };
    });
    
    res.json({
      success: true,
      locations: transformedLocations,
      count: transformedLocations.length
    });
    
  } catch (error) {
    console.error(` Error fetching ${req.params.area} locations:`, error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch locations',
      message: error.message,
      locations: []
    });
  }
});

module.exports = router;
