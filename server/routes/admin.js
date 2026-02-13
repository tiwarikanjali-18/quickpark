// server/routes/admin.js - COMPLETE UPDATED VERSION WITH 12 LOCATIONS
const express = require("express");
const router = express.Router();
const Booking = require("../models/booking");
const Location = require("../models/location");
const User = require("../models/user");
const Slot = require("../models/slot");
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');


// Admin authentication middleware
const adminAuth = (req, res, next) => {
  const adminToken = req.query.adminToken || req.headers['admin-token'];
  console.log('Admin auth check, token:', adminToken);
  
  if (adminToken === 'QUICKPARK_ADMIN_2025') {
    console.log('Admin authenticated successfully');
    next();
  } else {
    console.log('Admin authentication failed');
    return res.status(401).json({ error: 'Unauthorized admin access' });
  }
};
router.use(adminAuth);














// SYSTEM HEALTH & TEST ROUTES
router.get('/health', async (req, res) => {
  try {
    const dbStats = {
      totalBookings: await Booking.countDocuments(),
      totalLocations: await Location.countDocuments(),
      activeLocations: await Location.countDocuments({ isActive: true }),
      recentBookings: await Booking.countDocuments({
        createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
      })
    };

    console.log('System health check completed');
    res.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      database: dbStats,
      version: '1.0.0'
    });
  } catch (error) {
    console.error('Health check failed:', error);
    res.status(500).json({
      status: 'unhealthy',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

router.get('/test-bookings', async (req, res) => {
  console.log('TEST ROUTE HIT - admin/test-bookings');
  res.json({ message: 'Test route works!', timestamp: new Date() });
});

router.get('/test-collections', async (req, res) => {
  try {
    const collections = await mongoose.connection.db.listCollections().toArray();
    const collectionNames = collections.map(col => col.name);
    console.log('Available collections:', collectionNames);
    res.json({ collections: collectionNames });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// USER MANAGEMENT ROUTES
router.post('/migrate-user-ids', async (req, res) => {
  try {
    console.log('Starting user ID migration...');
    const bookings = await Booking.find({});
    console.log(`Found ${bookings.length} bookings to potentially migrate`);
    
    let migratedCount = 0;
    let createdUsers = [];
    
    for (const booking of bookings) {
      if (typeof booking.userId === 'string' && booking.userId.length === 6) {
        console.log(`Migrating booking ${booking._id} with userId: ${booking.userId}`);
        
        const userEmail = `user${booking.userId}@quickpark.com`;
        const userPhone = `+91 ${Math.random().toString().substr(2, 10)}`;
        
        let user = await User.findOne({ email: userEmail });
        
        if (!user) {
          user = new User({
            email: userEmail,
            phoneNumber: userPhone,
            password: await bcrypt.hash('quickpark123', 10),
            name: `User ${booking.userId}`,
            status: 'active',
            lastLogin: booking.createdAt || new Date()
          });
          
          await user.save();
          createdUsers.push(user);
          console.log(`Created user: ${user.email} with ID: ${user._id}`);
        }
        
        await Booking.findByIdAndUpdate(booking._id, {
          userId: user._id
        });
        
        migratedCount++;
      }
    }
    
    console.log(`Migration complete! Migrated ${migratedCount} bookings, created ${createdUsers.length} users`);
    
    res.json({
      message: 'User ID migration completed successfully',
      migratedBookings: migratedCount,
      createdUsers: createdUsers.length,
      newUsers: createdUsers.map(u => ({ _id: u._id, email: u.email, name: u.name }))
    });
    
  } catch (error) {
    console.error('Migration error:', error);
    res.status(500).json({ error: 'Migration failed', details: error.message });
  }
});

router.get('/users', async (req, res) => {
  try {
    const { page = 1, limit = 15, search = '', status, sortBy = 'createdAt' } = req.query;
    const filter = {};

    if (search) {
      filter.$or = [
        { email: { $regex: search, $options: 'i' } },
        { phoneNumber: { $regex: search, $options: 'i' } },
        { _id: { $regex: search, $options: 'i' } }
      ];
    }
    if (status) {
      filter.status = status;
    }

    const totalUsers = await User.countDocuments(filter);

    const users = await User.find(filter)
      .sort({ [sortBy]: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .lean();

    // Optionally, fetch booking stats per user
    const userIds = users.map(u => u._id);
    const bookingStats = await Booking.aggregate([
      { $match: { userId: { $in: userIds } } },
      {
        $group: {
          _id: "$userId",
          totalBookings: { $sum: 1 },
          totalSpent: { $sum: "$totalCost" },
          avgBookingValue: { $avg: "$totalCost" }
        }
      }
    ]);

    const statsMap = bookingStats.reduce((map, obj) => {
      map[obj._id.toString()] = obj;
      return map;
    }, {});

    const usersWithStats = users.map(u => ({
      ...u,
      totalBookings: statsMap[u._id.toString()]?.totalBookings ?? 0,
      totalSpent: statsMap[u._id.toString()]?.totalSpent ?? 0,
      avgBookingValue: statsMap[u._id.toString()]?.avgBookingValue ?? 0
    }));

    // Calculate user status counts for stats
    const allUsersCount = await User.countDocuments();
    const activeCount = await User.countDocuments({ status: 'active' });
    const inactiveCount = await User.countDocuments({ status: 'inactive' });
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const newUsersThisMonth = await User.countDocuments({ createdAt: { $gte: startOfMonth } });

    res.json({
      users: usersWithStats,
      totalUsers,
      currentPage: parseInt(page),
      totalPages: Math.ceil(totalUsers / limit),
      userStats: {
        totalUsers: allUsersCount,
        activeUsers: activeCount,
        inactiveUsers: inactiveCount,
        newUsersThisMonth
      }
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});



router.put('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, adminNotes } = req.body;
    console.log(`Mock update user ${id} with status: ${status}`);
    res.json({ 
      message: 'User updated successfully', 
      user: { _id: id, status, adminNotes, updatedAt: new Date() }
    });
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({ error: 'Failed to update user' });
  }
});

router.delete('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`Mock deactivate user ${id}`);
    res.json({ 
      message: 'User deactivated successfully', 
      user: { _id: id, status: 'deactivated', updatedAt: new Date() }
    });
  } catch (error) {
    console.error('Error deactivating user:', error);
    res.status(500).json({ error: 'Failed to deactivate user' });
  }
});

router.get('/users/:id/bookings', async (req, res) => {
  try {
    const { id } = req.params;
    const bookings = await Booking.find({ userId: id }).sort({ createdAt: -1 }).limit(50);
    
    const bookingStats = {
      totalBookings: bookings.length,
      totalSpent: bookings.reduce((sum, b) => sum + (b.totalCost || 0), 0),
      avgBookingValue: bookings.length > 0 ? bookings.reduce((sum, b) => sum + (b.totalCost || 0), 0) / bookings.length : 0,
      favoriteLocation: await Booking.aggregate([
        { $match: { userId: id } },
        { $group: { _id: "$location", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 1 }
      ])
    };

    res.json({ bookings, bookingStats });
  } catch (error) {
    console.error('Error fetching user bookings:', error);
    res.status(500).json({ error: 'Failed to fetch user bookings' });
  }
});

// BOOKING MANAGEMENT ROUTES
router.get('/bookings', async (req, res) => {
  try {
    console.log('BOOKINGS ROUTE HIT - Fetching admin bookings...');
    const { page = 1, limit = 50, status, vehicleType, date, locationId } = req.query;
    
    let filter = {};
    if (status) filter.status = status;
    if (vehicleType) filter.vehicleType = vehicleType;
    if (date) filter.date = date;
    if (locationId) filter.locationId = locationId;
    const bookings = await Booking.find(filter)
  .sort({ createdAt: -1 })
  .limit(parseInt(limit))
  .skip((page - 1) * parseInt(limit))
  .populate('userId', 'name email'); // <-- Add this line

    const total = await Booking.countDocuments(filter);
    console.log(`Found ${bookings.length} bookings out of ${total} total`);

    const summary = {
      totalRevenue: bookings.reduce((sum, booking) => sum + (booking.totalCost || 0), 0),
      avgCost: bookings.length > 0 ? bookings.reduce((sum, booking) => sum + (booking.totalCost || 0), 0) / bookings.length : 0,
      statusBreakdown: bookings.map(b => ({ status: b.status, vehicleType: b.vehicleType }))
    };

    res.json({
      bookings,
      total,
      totalPages: Math.ceil(total / parseInt(limit)),
      currentPage: parseInt(page),
      summary
    });
  } catch (error) {
    console.error('Error fetching bookings:', error);
    res.status(500).json({ 
      message: 'Failed to fetch bookings', 
      error: error.message,
      bookings: [],
      total: 0 
    });
  }
});

router.put('/bookings/:id', async (req, res) => {
  try {
    console.log(`Updating booking ${req.params.id}`);
    const { id } = req.params;
    const { status, valetStatus, adminNotes } = req.body;

    const updateData = {};
    if (status) updateData.status = status;
    if (valetStatus) updateData.valetStatus = valetStatus;
    if (adminNotes) updateData.adminNotes = adminNotes;
    updateData.updatedAt = new Date();

    const booking = await Booking.findByIdAndUpdate(id, updateData, { new: true });
    
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    console.log(`Booking ${id} updated successfully`);
    res.json({ message: 'Booking updated successfully', booking });
  } catch (error) {
    console.error('Error updating booking:', error);
    res.status(500).json({ message: 'Failed to update booking', error: error.message });
  }
});

router.delete('/bookings/:id', async (req, res) => {
  try {
    console.log(`Deleting booking ${req.params.id}`);
    const { id } = req.params;
    const booking = await Booking.findByIdAndDelete(id);
    
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    console.log(`Booking ${id} deleted successfully`);
    res.json({ message: 'Booking deleted successfully', booking });
  } catch (error) {
    console.error('Error deleting booking:', error);
    res.status(500).json({ message: 'Failed to delete booking', error: error.message });
  }
});

// LOCATION MANAGEMENT ROUTES
router.get('/locations', async (req, res) => {
  try {
    console.log('Fetching ALL locations with analytics...');
    const { area, status, sortBy = 'name' } = req.query;
    
    let filter = {};
    if (area) filter.area = area;
    if (status) filter.isActive = status === 'active';

    const locations = await Location.find(filter).sort({ [sortBy]: 1 });
    console.log(`Found ${locations.length} total locations`);

    const locationsWithStats = await Promise.all(
  locations.map(async (location) => {
    // Fetch related bookings for stats
    const bookings = await Booking.find({ 
      $or: [
        { locationId: location.locationId },
        { location: location.name }
      ]
    });

    const totalBookings = bookings.length;
    const revenue = bookings.reduce((sum, b) => sum + (b.totalCost || 0), 0);
    const avgBookingValue = totalBookings > 0 ? revenue / totalBookings : 0;

    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const todayBookings = bookings.filter(b => new Date(b.createdAt) >= startOfDay);

    const vehicleBreakdown = bookings.reduce((acc, booking) => {
      const type = booking.vehicleType || 'unknown';
      acc[type] = (acc[type] || 0) + 1;
      return acc;
    }, {});

    // IMPORTANT: transform to normalized object first
    const loc = location.toObject(); // applies your toObject transform

    // Compute totals on normalized keys
    const totalCapacity = Object.values(loc.totalSpots || {}).reduce((a, b) => a + Number(b), 0);
    const occupancyRate = totalCapacity > 0 ? Math.min((totalBookings / totalCapacity) * 100, 95) : 0;

    return {
      ...loc, // normalized fields (id=locationId, TitleCase keys, operatingHours)
      analytics: {
        totalBookings,
        revenue,
        avgBookingValue: Math.round(avgBookingValue),
        todayBookings: todayBookings.length,
        occupancyRate: Math.round(occupancyRate),
        vehicleBreakdown,
        revenuePerSpot: totalCapacity > 0 ? Math.round(revenue / totalCapacity) : 0
      }
    };
  })
);

    const locationStats = {
      totalLocations: locations.length,
      activeLocations: locations.filter(l => l.isActive).length,
      totalCapacity: locations.reduce((sum, l) => 
        sum + Object.values(l.totalSpots || {}).reduce((a, b) => a + b, 0), 0),
      totalRevenue: locationsWithStats.reduce((sum, l) => sum + l.analytics.revenue, 0),
      avgOccupancy: Math.round(
        locationsWithStats.reduce((sum, l) => sum + l.analytics.occupancyRate, 0) / (locations.length || 1)
      ),
      areaBreakdown: {
        Andheri: locations.filter(l => l.area === 'Andheri').length,
        Juhu: locations.filter(l => l.area === 'Juhu').length,
        'Vile Parle': locations.filter(l => l.area === 'Vile Parle').length
      }
    };

    res.json({
      success: true,
      locations: locationsWithStats,
      locationStats
    });
  } catch (error) {
    console.error('Error fetching locations:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to fetch locations',
      message: error.message 
    });
  }
});
router.post('/locations/seed', async (req, res) => {
  try {
    await Location.deleteMany({});
    console.log('Cleared existing locations');
    
    const sampleLocations = [
      {
        locationId: 'ANH_001',
        name: 'Phoenix Marketcity Mall',
        area: 'Andheri',
        address: 'Lal Bahadur Marg, Kurla West, Mumbai 400070',
        location: { type: 'Point', coordinates: [72.8811, 19.0822] },
        totalSpots: { car: 200, bike: 150, scooter: 75, suv: 50, electric: 25 },
        availableSpots: { car: 48, bike: 36, scooter: 18, suv: 12, electric: 6 },
        pricing: { car: 40, bike: 15, scooter: 15, suv: 60, electric: 35 },
        amenities: ['CCTV', 'Security Guard', 'Valet Service','24/7 Access'],
        operatingHours: { start: '00:00', end: '23:59' },
        contactInfo: { phone: '+91-9876543210' },
        isActive: true
      },
      {
        locationId: 'ANH_002',
        name: 'Andheri Sports Complex',
        area: 'Andheri',
        address: 'S.V. Road, Andheri West, Mumbai 400058',
        location: { type: 'Point', coordinates: [72.8697, 19.1136] },
        totalSpots: { car: 80, bike: 60, scooter: 30, suv: 20, electric: 10 },
        availableSpots: { car: 18, bike: 12, scooter: 6, suv: 4, electric: 2 },
        pricing: { car: 35, bike: 12, scooter: 12, suv: 50, electric: 30 },
        amenities: ['CCTV', 'Security Guard', '24/7 Access', 'Valet Service','Covered Parking'],
        operatingHours: { start: '00:00', end: '23:59' },
        contactInfo: { phone: '+91-9876543211' },
        isActive: true
      },
      {
        locationId: 'ANH_003',
        name: 'Marol Pipeline Metro Station',
        area: 'Andheri',
        address: 'Pipeline Road, Marol, Andheri East, Mumbai 400059',
        location: { type: 'Point', coordinates: [72.8681, 19.1197] },
        totalSpots: { car: 32, bike: 24, scooter: 12, suv: 8, electric: 4 },
        availableSpots: { car: 9, bike: 7, scooter: 3, suv: 2, electric: 1 },
        pricing: { car: 30, bike: 10, scooter: 10, suv: 45, electric: 25 },
        amenities: ['CCTV', 'Security Guard', '24/7 Access','Valet Service'],
        operatingHours: { start: '00:00', end: '23:59' },
        contactInfo: { phone: '+91-9876543212' },
        isActive: true
      },
      {
        locationId: 'ANH_004',
        name: 'Infinity Mall Andheri',
        area: 'Andheri',
        address: 'Link Road, Andheri West, Mumbai 400053',
        location: { type: 'Point', coordinates: [72.8261, 19.1368] },
        totalSpots: { car: 140, bike: 105, scooter: 53, suv: 35, electric: 17 },
        availableSpots: { car: 38, bike: 29, scooter: 14, suv: 9, electric: 5 },
        pricing: { car: 45, bike: 18, scooter: 18, suv: 65, electric: 40 },
        amenities: ['CCTV', 'Security Guard', 'Valet Service', 'Covered Parking'],
        operatingHours: { start: '00:00', end: '23:59' },
        contactInfo: { phone: '+91-9876543213' },
        isActive: true
      },
      {
        locationId: 'JUH_001',
        name: 'Juhu Beach Parking Plaza',
        area: 'Juhu',
        address: 'Juhu Beach Road, Juhu, Mumbai 400049',
        location: { type: 'Point', coordinates: [72.8258, 19.0990] },
        totalSpots: { car: 120, bike: 90, scooter: 60, suv: 20, electric: 10 },
        availableSpots: { car: 34, bike: 26, scooter: 17, suv: 6, electric: 2 },
        pricing: { car: 50, bike: 20, scooter: 20, suv: 70, electric: 45 },
        amenities: ['CCTV', 'Security Guard', 'Valet Service', 'Covered Parking'],
        operatingHours: { start: '00:00', end: '23:59' },
        contactInfo: { phone: '+91-9876543214' },
        isActive: true
      },
      {
        locationId: 'JUH_002',
        name: 'Sahara Star Hotel Parking',
        area: 'Juhu',
        address: 'Opposite Domestic Airport, Vile Parle East, Mumbai 400099',
        location: { type: 'Point', coordinates: [72.8656, 19.0896] },
        totalSpots: { car: 60, bike: 45, scooter: 23, suv: 15, electric: 7 },
        availableSpots: { car: 24, bike: 18, scooter: 9, suv: 6, electric: 3 },
        pricing: { car: 45, bike: 22, scooter: 22, suv: 65, electric: 40 },
        amenities: ['Valet Service', 'Security Guard', 'CCTV', '24/7 Access'],
        operatingHours: { start: '00:00', end: '23:59' },
        contactInfo: { phone: '+91-9876543215' },
        isActive: true
      },
      {
        locationId: 'JUH_003',
        name: 'JVPD Scheme Market Parking',
        area: 'Juhu',
        address: 'Gulmohar Cross Road, JVPD Scheme, Juhu, Mumbai 400049',
        location: { type: 'Point', coordinates: [72.8337, 19.1067] },
        totalSpots: { car: 48, bike: 36, scooter: 18, suv: 12, electric: 6 },
        availableSpots: { car: 14, bike: 11, scooter: 5, suv: 3, electric: 2 },
        pricing: { car: 40, bike: 15, scooter: 15, suv: 55, electric: 35 },
        amenities: ['CCTV', 'Security Guard', 'Valet Service','24/7 Access'],
        operatingHours: { start: '00:00', end: '23:59' },
        contactInfo: { phone: '+91-9876543216' },
        isActive: true
      },
      {
        locationId: 'JUH_004',
        name: 'Juhu Tara Road Parking',
        area: 'Juhu',
        address: 'Juhu Tara Road, Near Prithvi Theatre, Mumbai 400049',
        location: { type: 'Point', coordinates: [72.8267, 19.1045] },
        totalSpots: { car: 36, bike: 27, scooter: 14, suv: 9, electric: 4 },
        availableSpots: { car: 11, bike: 8, scooter: 4, suv: 3, electric: 1 },
        pricing: { car: 35, bike: 12, scooter: 12, suv: 50, electric: 30 },
        amenities: ['CCTV', 'Security Guard', 'Valet Service','24/7 Access'],
        operatingHours: { start: '00:00', end: '23:59' },
        contactInfo: { phone: '+91-9876543217' },
        isActive: true
      },
      {
        locationId: 'VIL_001',
        name: 'Vile Parle Railway Station Parking',
        area: 'Vile Parle',
        address: 'Station Road, Vile Parle West, Mumbai 400056',
        location: { type: 'Point', coordinates: [72.8263, 19.1075] },
        totalSpots: { car: 100, bike: 75, scooter: 38, suv: 25, electric: 12 },
        availableSpots: { car: 30, bike: 23, scooter: 11, suv: 8, electric: 3 },
        pricing: { car: 35, bike: 12, scooter: 12, suv: 50, electric: 30 },
        amenities: ['CCTV', 'Security Guard', '24/7 Access','Valet Service'],
        operatingHours: { start: '00:00', end: '23:59' },
        contactInfo: { phone: '+91-9876543218' },
        isActive: true
      },
      {
        locationId: 'VIL_002',
        name: 'Shoppers Stop Vile Parle',
        area: 'Vile Parle',
        address: 'Hanuman Road, Vile Parle West, Mumbai 400056',
        location: { type: 'Point', coordinates: [72.8240, 19.1057] },
        totalSpots: { car: 72, bike: 54, scooter: 27, suv: 18, electric: 9 },
        availableSpots: { car: 20, bike: 15, scooter: 8, suv: 5, electric: 2 },
        pricing: { car: 40, bike: 18, scooter: 18, suv: 60, electric: 35 },
        amenities: ['CCTV', 'Security Guard', 'Valet Service','24/7 Access'],
        operatingHours: { start: '00:00', end: '23:59' },
        contactInfo: { phone: '+91-9876543219' },
        isActive: true
      },
      {
        locationId: 'VIL_003',
        name: 'Ashok Nagar Community Parking',
        area: 'Vile Parle',
        address: 'Ashok Nagar, JVPD Scheme, Vile Parle, Mumbai 400049',
        location: { type: 'Point', coordinates: [72.8312, 19.1045] },
        totalSpots: { car: 40, bike: 30, scooter: 15, suv: 10, electric: 5 },
        availableSpots: { car: 12, bike: 9, scooter: 5, suv: 3, electric: 1 },
        pricing: { car: 30, bike: 10, scooter: 10, suv: 45, electric: 25 },
        amenities: ['CCTV', 'Security Guard', 'Valet Service','24/7 Access'],
        operatingHours: { start: '00:00', end: '23:59' },
        contactInfo: { phone: '+91-9876543220' },
        isActive: true
      },
      {
        locationId: 'VIL_004',
        name: 'Vile Parle East Metro Parking',
        area: 'Vile Parle',
        address: 'Near Vile Parle East Metro Station, Mumbai 400057',
        location: { type: 'Point', coordinates: [72.8421, 19.1064] },
        totalSpots: { car: 52, bike: 39, scooter: 20, suv: 13, electric: 6 },
        availableSpots: { car: 17, bike: 13, scooter: 7, suv: 4, electric: 2 },
        pricing: { car: 38, bike: 15, scooter: 15, suv: 55, electric: 33 },
        amenities: ['CCTV', 'Security Guard', '24/7 Access', 'Valet Service'],
        operatingHours: { start: '00:00', end: '23:59' },
        contactInfo: { phone: '+91-9876543221' },
        isActive: true
      }
    ];

    const createdLocations = await Location.insertMany(sampleLocations);
    
    res.json({
      success: true,
      message: `Successfully created ${createdLocations.length} comprehensive parking locations across Mumbai`,
      locations: createdLocations.map(l => ({ 
        locationId: l.locationId, 
        name: l.name, 
        area: l.area
      }))
    });
  } catch (error) {
    console.error('Error seeding locations:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to seed locations',
      message: error.message 
    });
  }
});


   
router.delete('/locations/clear', async (req, res) => {
  try {
    const result = await Location.deleteMany({});
    console.log(`Cleared ${result.deletedCount} locations`);
    
    res.json({ 
      success: true,
      message: `Successfully deleted ${result.deletedCount} locations`,
      deletedCount: result.deletedCount
    });
  } catch (error) {
    console.error('Error clearing locations:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to clear locations', 
      message: error.message 
    });
  }
});

router.put('/locations/:locationId', async (req, res) => {
  try {
    const { locationId } = req.params;
    const { isActive } = req.body;
    
    const location = await Location.findOneAndUpdate(
      { locationId },
      { isActive, lastUpdated: new Date() },
      { new: true }
    );
    
    if (!location) {
      return res.status(404).json({ 
        success: false,
        error: 'Location not found' 
      });
    }
    
    res.json({ 
      success: true,
      message: 'Location updated successfully', 
      location 
    });
  } catch (error) {
    console.error('Error updating location:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to update location',
      message: error.message 
    });
  }
});

router.delete('/locations/:locationId', async (req, res) => {
  try {
    const { locationId } = req.params;
    
    const location = await Location.findOneAndUpdate(
      { locationId },
      { isActive: false, lastUpdated: new Date() },
      { new: true }
    );
    
    if (!location) {
      return res.status(404).json({ 
        success: false,
        error: 'Location not found' 
      });
    }
    
    res.json({ 
      success: true,
      message: 'Location deactivated successfully', 
      location 
    });
  } catch (error) {
    console.error('Error deactivating location:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to deactivate location',
      message: error.message 
    });
  }
});

// CREATE NEW LOCATION
router.post('/locations', async (req, res) => {
  try {
    const {
      locationId, name, area, address, coordinates, totalSpots, pricing, 
      amenities, operatingHours, contactInfo, peakHours
    } = req.body;

    const newLocation = new Location({
      locationId,
      name,
      area,
      address,
      location: {
        type: 'Point',
        coordinates: [parseFloat(coordinates[0]), parseFloat(coordinates[1])]
      },
      totalSpots: totalSpots || { car: 50, bike: 30, scooter: 20, suv: 15, electric: 10 },
      availableSpots: totalSpots || { car: 50, bike: 30, scooter: 20, suv: 15, electric: 10 },
      pricing: pricing || { car: 50, bike: 20, scooter: 25, suv: 75, electric: 60 },
      amenities: amenities || ['CCTV', 'Security Guard'],
      operatingHours: operatingHours || { start: '06:00', end: '23:00' },
      contactInfo: contactInfo || {},
      peakHours: peakHours || [{ start: '08:00', end: '10:00', multiplier: 1.5 }],
      isActive: true
    });

    await newLocation.save();
    res.status(201).json({ 
      success: true,
      message: 'Location created successfully', 
      location: newLocation 
    });
  } catch (error) {
    console.error('Error creating location:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to create location',
      message: error.message 
    });
  }
});
// Add to your existing server/routes/admin.js

// Dashboard overview endpoint
router.get('/dashboard', async (req, res) => {
  try {
    console.log('Fetching dashboard data...');
    
    // Get basic stats
    const totalBookings = await Booking.countDocuments();
    const totalLocations = await Location.countDocuments();
    const activeLocations = await Location.countDocuments({ isActive: true });
    const totalUsers = await User.countDocuments();
    
    // Get all bookings
    const allBookings = await Booking.find({});
    
    // Calculate revenue
    const totalRevenue = await Booking.aggregate([
      { $group: { _id: null, total: { $sum: "$totalCost" } } }
    ]);
    
    // Get booking trends (last 7 days)
    const lastWeek = new Date();
    lastWeek.setDate(lastWeek.getDate() - 7);
    const recentBookingsTrend = await Booking.countDocuments({
      createdAt: { $gte: lastWeek }
    });
    
    const stats = {
      totalBookings,
      totalLocations,
      activeLocations,
      totalUsers,
      totalRevenue: totalRevenue[0]?.total || 0,
      recentBookingsTrend
    };
    
    res.json({
      success: true,
      data: {
        stats,
        allBookings
      }
    });
  } catch (error) {
    console.error('Dashboard data fetch error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch dashboard data',
      message: error.message
    });
  }
});
//  ADD THESE NEW REAL-TIME SLOT MANAGEMENT ROUTES:

// Real-time slot availability (uses Location model)
router.get('/realtime-slots', async (req, res) => {
  try {
    console.log('📋 Fetching real-time slot availability...');
    
    const locations = await Location.find({ isActive: true }).sort({ area: 1, name: 1 });
    
    // Calculate totals across all locations
    const analytics = locations.reduce((acc, location) => {
      const totalSpots = Object.values(location.totalSpots.toObject()).reduce((sum, count) => sum + count, 0);
      const availableSpots = Object.values(location.availableSpots.toObject()).reduce((sum, count) => sum + count, 0);
      
      acc.totalSpots += totalSpots;
      acc.availableSpots += availableSpots;
      acc.occupiedSpots += (totalSpots - availableSpots);
      
      return acc;
    }, { totalSpots: 0, availableSpots: 0, occupiedSpots: 0 });

    analytics.utilizationRate = analytics.totalSpots > 0 ? 
      ((analytics.occupiedSpots / analytics.totalSpots) * 100).toFixed(1) : 0;

    res.json({
      success: true,
      locations: locations,
      analytics: analytics
    });
    
  } catch (error) {
    console.error(' Error fetching real-time slots:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch real-time slots' });
  }
});

// Quick book slot (decrements availableSpots)
router.post('/realtime-slots/quick-book', async (req, res) => {
  try {
    const { locationId, vehicleType, customerName, customerPhone, vehicleNumber, duration = 2 } = req.body;
    
    //  ATOMIC DECREMENT WITH AVAILABILITY CHECK
    const location = await Location.findOneAndUpdate(
      { 
        locationId, 
        [`availableSpots.${vehicleType}`]: { $gt: 0 } // Ensures spot available
      },
      { 
        $inc: { [`availableSpots.${vehicleType}`]: -1 },
        $set: { lastUpdated: new Date() }
      },
      { new: true }
    );
    
    if (!location) {
      return res.status(400).json({ 
        success: false, 
        message: `No ${vehicleType} spots available at this location` 
      });
    }
    
    // Create booking record
    const booking = new Booking({
      userId: new mongoose.Types.ObjectId(),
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
      valetInfo: {
        driverName: customerName,
        contactNumber: customerPhone,
        carNumber: vehicleNumber,
        specialInstructions: 'Admin quick booking'
      }
    });
    
    await booking.save();
    
    console.log(`🚗 ${vehicleType} booked at ${location.name} for ${customerName}`);
    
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


router.post('/realtime-slots/release/:bookingId', async (req, res) => {
  try {
    const { bookingId } = req.params;
    
    const booking = await Booking.findById(bookingId);
    if (!booking || booking.status === 'completed') {
      return res.status(404).json({ success: false, message: 'Active booking not found' });
    }
    
    //  ATOMIC INCREMENT
    const location = await Location.findOneAndUpdate(
      { locationId: booking.locationId },
      { 
        $inc: { 
          [`availableSpots.${booking.vehicleType}`]: 1,
          totalRevenue: booking.totalCost 
        },
        $set: { lastUpdated: new Date() }
      },
      { new: true }
    );
    
    if (!location) {
      return res.status(404).json({ success: false, message: 'Location not found' });
    }
    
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


// Get active bookings for real-time management
// In server/routes/admin.js - Update the realtime-slots route
router.get('/realtime-slots', async (req, res) => {
  try {
    console.log('📋 Fetching real-time slot availability...');
    
    const { date } = req.query; // Optional date filter
    const targetDate = date || new Date().toISOString().split('T')[0];
    
    const locations = await Location.find({ isActive: true }).sort({ area: 1, name: 1 });
    
    // Calculate REAL availability based on bookings for that date
    const locationsWithRealAvailability = await Promise.all(
      locations.map(async (location) => {
        const realAvailableSpots = {};
        
        // For each vehicle type, calculate real availability
        for (const vehicleType of ['Car', 'Bike', 'Scooter', 'SUV', 'Electric']) {
          // Count bookings for this location, date, and vehicle type
          const bookedCount = await Booking.countDocuments({
            locationId: location.locationId,
            vehicleType: vehicleType,
            date: targetDate,
            status: { $in: ['pending', 'confirmed', 'active'] }
          });
          
          // Calculate real available spots
          const totalSpots = location.totalSpots[vehicleType] || 0;
          realAvailableSpots[vehicleType] = Math.max(0, totalSpots - bookedCount);
        }
        
        return {
          ...location.toObject(),
          availableSpots: realAvailableSpots //  REAL-TIME AVAILABILITY
        };
      })
    );
    
    // Calculate analytics
    const analytics = locationsWithRealAvailability.reduce((acc, location) => {
      const totalSpots = Object.values(location.totalSpots).reduce((sum, count) => sum + count, 0);
      const availableSpots = Object.values(location.availableSpots).reduce((sum, count) => sum + count, 0);
      
      acc.totalSpots += totalSpots;
      acc.availableSpots += availableSpots;
      acc.occupiedSpots += (totalSpots - availableSpots);
      
      return acc;
    }, { totalSpots: 0, availableSpots: 0, occupiedSpots: 0 });

    analytics.utilizationRate = analytics.totalSpots > 0 ? 
      ((analytics.occupiedSpots / analytics.totalSpots) * 100).toFixed(1) : 0;

    res.json({
      success: true,
      locations: locationsWithRealAvailability,
      analytics: analytics,
      date: targetDate
    });
    
  } catch (error) {
    console.error(' Error fetching real-time slots:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch real-time slots' });
  }
});

// POST /slots/:slotId/book
router.post('/slots/:slotId/book', async (req, res) => {
  const { slotId } = req.params;
  const { userId, userName } = req.body;

  try {
    const slot = await Slot.findById(slotId);
    if (!slot || !slot.isActive) 
      return res.status(404).json({ success: false, message: 'Slot not found or inactive' });

    // Check availability by counting active bookings in the slot
    const activeBookingsCount = slot.bookings.filter(b => b.status === 'active').length;

    if (activeBookingsCount >= slot.totalCapacity) {
      return res.status(400).json({ success: false, message: 'Slot is fully booked' });
    }

    // Add booking to slot
    slot.bookings.push({ userId, userName, bookedAt: new Date(), status: 'active' });
    slot.currentBookings = activeBookingsCount + 1;

    await slot.save();

    res.json({ success: true, message: 'Slot booked successfully', slot });
  } catch (err) {
    console.error('Error booking slot:', err);
    res.status(500).json({ success: false, message: 'Failed to book slot' });
  }
});

// POST /slots/:slotId/release/:bookingId
router.post('/slots/:slotId/release/:bookingId', async (req, res) => {
  const { slotId, bookingId } = req.params;

  try {
    const slot = await Slot.findById(slotId);
    if (!slot) return res.status(404).json({ success: false, message: 'Slot not found' });

    const booking = slot.bookings.id(bookingId);
    if (!booking || booking.status !== 'active') {
      return res.status(400).json({ success: false, message: 'Booking not active or not found' });
    }

    booking.status = 'cancelled';

    // Update active booking count
    slot.currentBookings = Math.max(0, slot.currentBookings - 1);

    await slot.save();

    res.json({ success: true, message: 'Slot released successfully', slot });
  } catch (err) {
    console.error('Error releasing slot:', err);
    res.status(500).json({ success: false, message: 'Failed to release slot' });
  }
});
// GET /slots?date=YYYY-MM-DD
router.get('/slots', async (req, res) => {
  const { date } = req.query;

  try {
    const filter = { isActive: true };
    if (date) filter.date = date;

    const slots = await Slot.find(filter).lean();

    const processedSlots = slots.map(slot => {
      const activeCount = slot.bookings.filter(b => b.status === 'active').length;

      return {
        ...slot,
        activeBookingsCount: activeCount,
        availableSpots: slot.totalCapacity - activeCount,
      };
    });

    res.json({ success: true, slots: processedSlots });
  } catch (err) {
    console.error('Error fetching slots:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch slots' });
  }
});


module.exports = router;
