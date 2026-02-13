// server/seedLocations.js - FIXED VERSION
const mongoose = require('mongoose');
const Location = require('./models/location');

const mumbaiLocations = [
  // ANDHERI LOCATIONS
  {
    locationId: "ANH_001",
    name: "Phoenix Marketcity Mall",
    area: "Andheri",
    subArea: "Kurla West",
    address: "Lal Bahadur Shastri Marg, Kurla West, Mumbai 400070",
    location: {
      type: 'Point',
      coordinates: [72.8811, 19.0822] // [longitude, latitude]
    },
    totalSpots: {
      Car: 400,
      Bike: 100,
      Scooter: 50,
      SUV: 30,
      Electric: 20
    },
    availableSpots: {
      Car: 120,
      Bike: 30,
      Scooter: 15,
      SUV: 8,
      Electric: 5
    },
    pricing: {
      Car: 40,
      Bike: 15,
      Scooter: 15,
      SUV: 60,
      Electric: 35
    },
    floors: ["Floor B1", "Floor B2", "Floor B3"],
    amenities: ["CCTV", "Security Guard", "Valet Service"],
    operatingHours: {
      start: "00:00",
      end: "23:59"
    },
    contactInfo: {
      phone: "+91-9876543210"
    },
    isActive: true,
    rating: 4.5,
    reviews: 1240
  },
  {
    locationId: "ANH_002",
    name: "Andheri Sports Complex",
    area: "Andheri",
    subArea: "Andheri West",
    address: "S.V. Road, Andheri West, Mumbai 400058",
    location: {
      type: 'Point',
      coordinates: [72.8697, 19.1136]
    },
    totalSpots: {
      Car: 150,
      Bike: 35,
      Scooter: 30,
      SUV: 20,
      Electric: 15
    },
    availableSpots: {
      Car: 45,
      Bike: 12,
      Scooter: 10,
      SUV: 5,
      Electric: 3
    },
    pricing: {
      Car: 35,
      Bike: 12,
      Scooter: 12,
      SUV: 50,
      Electric: 30
    },
    floors: ["Ground Floor", "Floor 1"],
    amenities: ["CCTV", "Security Guard", "24/7 Access", "Covered Parking"],
    operatingHours: {
      start: "00:00",
      end: "23:59"
    },
    contactInfo: {
      phone: "+91-9876543211"
    },
    isActive: true,
    rating: 4.2,
    reviews: 890
  },
  {
    locationId: "ANH_003",
    name: "Marol Pipeline Metro Station",
    area: "Andheri",
    subArea: "Marol",
    address: "Pipeline Road, Marol, Andheri East, Mumbai 400059",
    location: {
      type: 'Point',
      coordinates: [72.8681, 19.1197]
    },
    totalSpots: {
      Car: 60,
      Bike: 15,
      Scooter: 12,
      SUV: 8,
      Electric: 5
    },
    availableSpots: {
      Car: 22,
      Bike: 8,
      Scooter: 5,
      SUV: 3,
      Electric: 2
    },
    pricing: {
      Car: 30,
      Bike: 10,
      Scooter: 10,
      SUV: 45,
      Electric: 25
    },
    floors: ["Ground Floor"],
    amenities: ["Metro Connectivity", "CCTV", "Security Guard", "24/7 Access"],
    operatingHours: {
      start: "05:00",
      end: "00:00"
    },
    contactInfo: {
      phone: "+91-9876543212"
    },
    isActive: true,
    rating: 4.0,
    reviews: 567
  },
  {
    locationId: "ANH_004",
    name: "Infinity Mall Andheri",
    area: "Andheri",
    subArea: "Andheri West",
    address: "Link Road, Andheri West, Mumbai 400053",
    location: {
      type: 'Point',
      coordinates: [72.8261, 19.1368]
    },
    totalSpots: {
      Car: 280,
      Bike: 70,
      Scooter: 60,
      SUV: 25,
      Electric: 15
    },
    availableSpots: {
      Car: 95,
      Bike: 25,
      Scooter: 20,
      SUV: 8,
      Electric: 5
    },
    pricing: {
      Car: 45,
      Bike: 18,
      Scooter: 18,
      SUV: 65,
      Electric: 40
    },
    floors: ["Floor B1", "Floor B2", "Ground Floor"],
    amenities: ["CCTV", "Security Guard", "Valet Service", "Covered Parking"],
    operatingHours: {
      start: "10:00",
      end: "23:00"
    },
    contactInfo: {
      phone: "+91-9876543213"
    },
    isActive: true,
    rating: 4.6,
    reviews: 2100
  },

  // JUHU LOCATIONS
  {
    locationId: "JUH_001",
    name: "Juhu Beach Parking Plaza",
    area: "Juhu",
    subArea: "Juhu Beach",
    address: "Juhu Beach Road, Juhu, Mumbai 400049",
    location: {
      type: 'Point',
      coordinates: [72.8258, 19.0990]
    },
    totalSpots: {
      Car: 240,
      Bike: 60,
      Scooter: 50,
      SUV: 25,
      Electric: 15
    },
    availableSpots: {
      Car: 85,
      Bike: 20,
      Scooter: 15,
      SUV: 8,
      Electric: 5
    },
    pricing: {
      Car: 50,
      Bike: 20,
      Scooter: 20,
      SUV: 70,
      Electric: 45
    },
    floors: ["Ground Floor", "Floor 1", "Floor 2"],
    amenities: ["Beach Access", "CCTV", "Security Guard", "Valet Service", "Covered Parking"],
    operatingHours: {
      start: "00:00",
      end: "23:59"
    },
    contactInfo: {
      phone: "+91-9876543214"
    },
    isActive: true,
    rating: 4.3,
    reviews: 1850
  },
  {
    locationId: "JUH_002",
    name: "Sahara Star Hotel Parking",
    area: "Juhu",
    subArea: "Vile Parle East",
    address: "Opposite Domestic Airport, Vile Parle East, Mumbai 400099",
    location: {
      type: 'Point',
      coordinates: [72.8656, 19.0896]
    },
    totalSpots: {
      Car: 120,
      Bike: 30,
      Scooter: 25,
      SUV: 20,
      Electric: 15
    },
    availableSpots: {
      Car: 60,
      Bike: 15,
      Scooter: 10,
      SUV: 8,
      Electric: 5
    },
    pricing: {
      Car: 45,
      Bike: 22,
      Scooter: 22,
      SUV: 65,
      Electric: 40
    },
    floors: ["Floor B1", "Ground Floor"],
    amenities: ["Valet Service", "Security Guard", "CCTV", "24/7 Access"],
    operatingHours: {
      start: "00:00",
      end: "23:59"
    },
    contactInfo: {
      phone: "+91-9876543215"
    },
    isActive: true,
    rating: 4.7,
    reviews: 950
  },
  {
    locationId: "JUH_003",
    name: "JVPD Scheme Market Parking",
    area: "Juhu",
    subArea: "JVPD",
    address: "Gulmohar Cross Road, JVPD Scheme, Juhu, Mumbai 400049",
    location: {
      type: 'Point',
      coordinates: [72.8337, 19.1067]
    },
    totalSpots: {
      Car: 90,
      Bike: 25,
      Scooter: 20,
      SUV: 10,
      Electric: 10
    },
    availableSpots: {
      Car: 35,
      Bike: 10,
      Scooter: 8,
      SUV: 3,
      Electric: 2
    },
    pricing: {
      Car: 40,
      Bike: 15,
      Scooter: 15,
      SUV: 55,
      Electric: 35
    },
    floors: ["Ground Floor", "Floor 1"],
    amenities: ["Market Access", "CCTV", "Security Guard", "Valet Service"],
    operatingHours: {
      start: "06:00",
      end: "23:00"
    },
    contactInfo: {
      phone: "+91-9876543216"
    },
    isActive: true,
    rating: 4.1,
    reviews: 720
  },
  {
    locationId: "JUH_004",
    name: "Juhu Tara Road Parking",
    area: "Juhu",
    subArea: "Juhu Tara",
    address: "Juhu Tara Road, Near Prithvi Theatre, Mumbai 400049",
    location: {
      type: 'Point',
      coordinates: [72.8267, 19.1045]
    },
    totalSpots: {
      Car: 70,
      Bike: 20,
      Scooter: 15,
      SUV: 8,
      Electric: 5
    },
    availableSpots: {
      Car: 28,
      Bike: 8,
      Scooter: 5,
      SUV: 2,
      Electric: 1
    },
    pricing: {
      Car: 35,
      Bike: 12,
      Scooter: 12,
      SUV: 50,
      Electric: 30
    },
    floors: ["Ground Floor"],
    amenities: ["Theatre Access", "CCTV", "Security Guard", "Valet Service"],
    operatingHours: {
      start: "00:00",
      end: "23:59"
    },
    contactInfo: {
      phone: "+91-9876543217"
    },
    isActive: true,
    rating: 3.9,
    reviews: 445
  },

  // VILE PARLE LOCATIONS
  {
    locationId: "VIL_001",
    name: "Vile Parle Railway Station Parking",
    area: "Vile Parle",
    subArea: "Vile Parle West",
    address: "Station Road, Vile Parle West, Mumbai 400056",
    location: {
      type: 'Point',
      coordinates: [72.8263, 19.1075]
    },
    totalSpots: {
      Car: 200,
      Bike: 50,
      Scooter: 40,
      SUV: 15,
      Electric: 10
    },
    availableSpots: {
      Car: 75,
      Bike: 20,
      Scooter: 15,
      SUV: 5,
      Electric: 3
    },
    pricing: {
      Car: 35,
      Bike: 12,
      Scooter: 12,
      SUV: 50,
      Electric: 30
    },
    floors: ["Ground Floor", "Floor 1"],
    amenities: ["Railway Connectivity", "CCTV", "Security Guard", "24/7 Access"],
    operatingHours: {
      start: "00:00",
      end: "23:59"
    },
    contactInfo: {
      phone: "+91-9876543218"
    },
    isActive: true,
    rating: 4.4,
    reviews: 1560
  },
  {
    locationId: "VIL_002",
    name: "Shoppers Stop Vile Parle",
    area: "Vile Parle",
    subArea: "Vile Parle West",
    address: "Hanuman Road, Vile Parle West, Mumbai 400056",
    location: {
      type: 'Point',
      coordinates: [72.8240, 19.1057]
    },
    totalSpots: {
      Car: 140,
      Bike: 35,
      Scooter: 30,
      SUV: 15,
      Electric: 10
    },
    availableSpots: {
      Car: 50,
      Bike: 15,
      Scooter: 10,
      SUV: 5,
      Electric: 3
    },
    pricing: {
      Car: 40,
      Bike: 18,
      Scooter: 18,
      SUV: 60,
      Electric: 35
    },
    floors: ["Floor B1", "Ground Floor"],
    amenities: ["Shopping Mall", "CCTV", "Security Guard", "Valet Service"],
    operatingHours: {
      start: "10:00",
      end: "22:00"
    },
    contactInfo: {
      phone: "+91-9876543219"
    },
    isActive: true,
    rating: 4.5,
    reviews: 1320
  },
  {
    locationId: "VIL_003",
    name: "Ashok Nagar Community Parking",
    area: "Vile Parle",
    subArea: "Ashok Nagar",
    address: "Ashok Nagar, JVPD Scheme, Vile Parle, Mumbai 400049",
    location: {
      type: 'Point',
      coordinates: [72.8312, 19.1045]
    },
    totalSpots: {
      Car: 80,
      Bike: 20,
      Scooter: 15,
      SUV: 10,
      Electric: 5
    },
    availableSpots: {
      Car: 30,
      Bike: 8,
      Scooter: 5,
      SUV: 3,
      Electric: 2
    },
    pricing: {
      Car: 30,
      Bike: 10,
      Scooter: 10,
      SUV: 45,
      Electric: 25
    },
    floors: ["Ground Floor"],
    amenities: ["Residential Area", "CCTV", "Security Guard", "Valet Service"],
    operatingHours: {
      start: "00:00",
      end: "23:59"
    },
    contactInfo: {
      phone: "+91-9876543220"
    },
    isActive: true,
    rating: 3.8,
    reviews: 290
  },
  {
    locationId: "VIL_004",
    name: "Vile Parle East Metro Parking",
    area: "Vile Parle",
    subArea: "Vile Parle East",
    address: "Near Vile Parle East Metro Station, Mumbai 400057",
    location: {
      type: 'Point',
      coordinates: [72.8421, 19.1064]
    },
    totalSpots: {
      Car: 100,
      Bike: 30,
      Scooter: 25,
      SUV: 12,
      Electric: 8
    },
    availableSpots: {
      Car: 42,
      Bike: 12,
      Scooter: 8,
      SUV: 4,
      Electric: 2
    },
    pricing: {
      Car: 38,
      Bike: 15,
      Scooter: 15,
      SUV: 55,
      Electric: 33
    },
    floors: ["Ground Floor", "Floor 1"],
    amenities: ["Metro Connectivity", "CCTV", "Security Guard", "Valet Service"],
    operatingHours: {
      start: "05:00",
      end: "00:00"
    },
    contactInfo: {
      phone: "+91-9876543221"
    },
    isActive: true,
    rating: 4.2,
    reviews: 678
  }
];

// Connect to MongoDB and seed locations
mongoose.connect('mongodb://localhost:27017/quickpark')
  .then(async () => {
    console.log(' Connected to MongoDB');
    
    // Clear existing locations
    await Location.deleteMany({});
    console.log('🗑️ Cleared existing locations');
    
    // Insert all Mumbai locations
    const insertedLocations = await Location.insertMany(mumbaiLocations);
    console.log('📍 Successfully seeded', insertedLocations.length, 'Mumbai parking locations!');
    
    //  PRICING VERIFICATION
    console.log('\n💰 PRICING VERIFICATION:');
    insertedLocations.forEach(location => {
      console.log(`\n${location.name}:`);
      console.log(`  Car: ₹${location.pricing.Car}/hr`);
      console.log(`  Bike: ₹${location.pricing.Bike}/hr`);
      console.log(`  Scooter: ₹${location.pricing.Scooter}/hr`);
      console.log(`  SUV: ₹${location.pricing.SUV}/hr`);
      console.log(`  Electric: ₹${location.pricing.Electric}/hr`);
    });
    
    // Show summary
    const summary = mumbaiLocations.reduce((acc, location) => {
      acc[location.area] = (acc[location.area] || 0) + 1;
      return acc;
    }, {});
    
    console.log('\n📊 Location Summary:');
    Object.entries(summary).forEach(([area, count]) => {
      console.log(`   ${area}: ${count} locations`);
    });
    
    console.log('\n🎯 Total spots across all locations:');
    const totalSpots = mumbaiLocations.reduce((acc, loc) => {
      acc.Car += loc.totalSpots.Car;
      acc.Bike += loc.totalSpots.Bike;
      acc.Scooter += loc.totalSpots.Scooter;
      acc.SUV += loc.totalSpots.SUV;
      acc.Electric += loc.totalSpots.Electric;
      return acc;
    }, { Car: 0, Bike: 0, Scooter: 0, SUV: 0, Electric: 0 });
    
    console.log(`   Cars: ${totalSpots.Car} spots`);
    console.log(`   Bikes: ${totalSpots.Bike} spots`);
    console.log(`   Scooters: ${totalSpots.Scooter} spots`);
    console.log(`   SUVs: ${totalSpots.SUV} spots`);
    console.log(`   Electric: ${totalSpots.Electric} spots`);
    
    process.exit(0);
  })
  .catch(err => {
    console.error(' Error seeding locations:', err);
    process.exit(1);
  });
