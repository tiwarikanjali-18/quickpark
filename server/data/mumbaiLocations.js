// server/data/mumbaiLocations.js - COMPLETE 12 LOCATIONS

const mumbaiParkingLocations = [
  // ===== ANDHERI LOCATIONS (4 locations) =====
  {
    id: "andheri_001",
    locationId: "ANH_001",
    name: "Phoenix Marketcity Mall",
    area: "Andheri",
    subArea: "Kurla West",
    address: "Lal Bahadur Shastri Marg, Kurla West, Mumbai 400070",
    totalSpots: 500,
    availableSpots: 120,
    floors: ["Floor B1", "Floor B2", "Floor B3"],
    vehicleTypes: ["Car", "Bike", "Scooter", "SUV", "Electric"],
    pricing: { Car: 40, Bike: 15, Scooter: 15, SUV: 60, Electric: 35 },
    amenities: ["CCTV", "Security Guard", "Valet Service"],
    coordinates: { lat: 19.0822, lng: 72.8811 },
    operatingHours: "24/7",
    contactNumber: "+91-9876543210",
    isActive: true,
    rating: 4.5,
    reviews: 1240
  },
  {
    id: "andheri_002",
    locationId: "ANH_002", 
    name: "Andheri Sports Complex",
    area: "Andheri",
    subArea: "Andheri West",
    address: "S.V. Road, Andheri West, Mumbai 400058",
    totalSpots: 200,
    availableSpots: 45,
    floors: ["Ground Floor", "Floor 1"],
    vehicleTypes: ["Car", "Bike", "Scooter", "SUV", "Electric"],
    pricing: { Car: 35, Bike: 12, Scooter: 12, SUV: 50, Electric: 30 },
    amenities: ["CCTV", "Security Guard", "24/7 Access", "Covered Parking"],
    coordinates: { lat: 19.1136, lng: 72.8697 },
    operatingHours: "24/7",
    contactNumber: "+91-9876543211",
    isActive: true,
    rating: 4.2,
    reviews: 890
  },
  {
    id: "andheri_003",
    locationId: "ANH_003",
    name: "Marol Pipeline Metro Station",
    area: "Andheri", 
    subArea: "Marol",
    address: "Pipeline Road, Marol, Andheri East, Mumbai 400059",
    totalSpots: 80,
    availableSpots: 22,
    floors: ["Ground Floor"],
    vehicleTypes: ["Car", "Bike", "Scooter", "SUV", "Electric"],
    pricing: { Car: 30, Bike: 10, Scooter: 10, SUV: 45, Electric: 25 },
    amenities: ["Metro Connectivity", "CCTV", "Security Guard", "24/7 Access"],
    coordinates: { lat: 19.1197, lng: 72.8681 },
    operatingHours: "5:00 AM - 12:00 AM",
    contactNumber: "+91-9876543212",
    isActive: true,
    rating: 4.0,
    reviews: 567
  },
  {
    id: "andheri_004",
    locationId: "ANH_004",
    name: "Infinity Mall Andheri",
    area: "Andheri",
    subArea: "Andheri West",
    address: "Link Road, Andheri West, Mumbai 400053",
    totalSpots: 350,
    availableSpots: 95,
    floors: ["Floor B1", "Floor B2", "Ground Floor"],
    vehicleTypes: ["Car", "SUV", "Electric", "Bike", "Scooter"],
    pricing: { Car: 45, Bike: 18, Scooter: 18, SUV: 65, Electric: 40 },
    amenities: ["CCTV", "Security Guard", "Valet Service", "Covered Parking"],
    coordinates: { lat: 19.1368, lng: 72.8261 },
    operatingHours: "10:00 AM - 11:00 PM",
    contactNumber: "+91-9876543213",
    isActive: true,
    rating: 4.6,
    reviews: 2100
  },

  // ===== JUHU LOCATIONS (4 locations) =====
  {
    id: "juhu_001",
    locationId: "JUH_001",
    name: "Juhu Beach Parking Plaza",
    area: "Juhu",
    subArea: "Juhu Beach",
    address: "Juhu Beach Road, Juhu, Mumbai 400049",
    totalSpots: 300,
    availableSpots: 85,
    floors: ["Ground Floor", "Floor 1", "Floor 2"],
    vehicleTypes: ["Car", "Bike", "Scooter", "SUV", "Electric"],
    pricing: { Car: 50, Bike: 20, Scooter: 20, SUV: 70, Electric: 45 },
    amenities: ["Beach Access", "CCTV", "Security Guard", "Valet Service", "Covered Parking"],
    coordinates: { lat: 19.0990, lng: 72.8258 },
    operatingHours: "24/7",
    contactNumber: "+91-9876543214",
    isActive: true,
    rating: 4.3,
    reviews: 1850
  },
  {
    id: "juhu_002",
    locationId: "JUH_002",
    name: "Sahara Star Hotel Parking",
    area: "Juhu",
    subArea: "Vile Parle East",
    address: "Opposite Domestic Airport, Vile Parle East, Mumbai 400099",
    totalSpots: 150,
    availableSpots: 60,
    floors: ["Floor B1", "Ground Floor"],
    vehicleTypes: ["Car", "Bike", "Scooter", "SUV", "Electric"],
    pricing: { Car: 45, Bike: 22, Scooter: 22, SUV: 65, Electric: 40 },
    amenities: ["Valet Service",  "Security Guard", "CCTV", "24/7 Access"],
    coordinates: { lat: 19.0896, lng: 72.8656 },
    operatingHours: "24/7",
    contactNumber: "+91-9876543215",
    isActive: true,
    rating: 4.7,
    reviews: 950
  },
  {
    id: "juhu_003",
    locationId: "JUH_003",
    name: "JVPD Scheme Market Parking",
    area: "Juhu",
    subArea: "JVPD",
    address: "Gulmohar Cross Road, JVPD Scheme, Juhu, Mumbai 400049",
    totalSpots: 120,
    availableSpots: 35,
    floors: ["Ground Floor", "Floor 1"],
    vehicleTypes: ["Car", "Bike", "Scooter", "SUV", "Electric"],
    pricing: { Car: 40, Bike: 15, Scooter: 15, SUV: 55, Electric: 35 },
    amenities: ["Market Access", "CCTV", "Security Guard", "Valet Service"],
    coordinates: { lat: 19.1067, lng: 72.8337 },
    operatingHours: "6:00 AM - 11:00 PM",
    contactNumber: "+91-9876543216",
    isActive: true,
    rating: 4.1,
    reviews: 720
  },
  {
    id: "juhu_004",
    locationId: "JUH_004",
    name: "Juhu Tara Road Parking",
    area: "Juhu",
    subArea: "Juhu Tara",
    address: "Juhu Tara Road, Near Prithvi Theatre, Mumbai 400049",
    totalSpots: 90,
    availableSpots: 28,
    floors: ["Ground Floor"],
    vehicleTypes: ["Car", "Bike", "Scooter", "SUV", "Electric"],
    pricing: { Car: 35, Bike: 12, Scooter: 12, SUV: 50, Electric: 30 },
    amenities: ["Theatre Access", "CCTV", "Security Guard", "Valet Service"],
    coordinates: { lat: 19.1045, lng: 72.8267 },
    operatingHours: "24/7",
    contactNumber: "+91-9876543217",
    isActive: true,
    rating: 3.9,
    reviews: 445
  },

  // ===== VILE PARLE LOCATIONS (4 locations) =====
  {
    id: "vile_parle_001",
    locationId: "VIL_001",
    name: "Vile Parle Railway Station Parking",
    area: "Vile Parle",
    subArea: "Vile Parle West",
    address: "Station Road, Vile Parle West, Mumbai 400056",
    totalSpots: 250,
    availableSpots: 75,
    floors: ["Ground Floor", "Floor 1"],
    vehicleTypes: ["Car", "Bike", "Scooter", "SUV", "Electric"],
    pricing: { Car: 35, Bike: 12, Scooter: 12, SUV: 50, Electric: 30 },
    amenities: ["Railway Connectivity", "CCTV", "Security Guard", "24/7 Access"],
    coordinates: { lat: 19.1075, lng: 72.8263 },
    operatingHours: "24/7",
    contactNumber: "+91-9876543218",
    isActive: true,
    rating: 4.4,
    reviews: 1560
  },
  {
    id: "vile_parle_002",
    locationId: "VIL_002",
    name: "Shoppers Stop Vile Parle",
    area: "Vile Parle",
    subArea: "Vile Parle West", 
    address: "Hanuman Road, Vile Parle West, Mumbai 400056",
    totalSpots: 180,
    availableSpots: 50,
    floors: ["Floor B1", "Ground Floor"],
    vehicleTypes: ["Car", "Bike", "Scooter", "SUV", "Electric"],
    pricing: { Car: 40, Bike: 18, Scooter: 18, SUV: 60, Electric: 35 },
    amenities: ["Shopping Mall", "CCTV", "Security Guard", "Valet Service"],
    coordinates: { lat: 19.1057, lng: 72.8240 },
    operatingHours: "10:00 AM - 10:00 PM",
    contactNumber: "+91-9876543219",
    isActive: true,
    rating: 4.5,
    reviews: 1320
  },
  {
    id: "vile_parle_003",
    locationId: "VIL_003",
    name: "Ashok Nagar Community Parking",
    area: "Vile Parle",
    subArea: "Ashok Nagar",
    address: "Ashok Nagar, JVPD Scheme, Vile Parle, Mumbai 400049",
    totalSpots: 100,
    availableSpots: 30,
    floors: ["Ground Floor"],
    vehicleTypes: ["Car", "Bike", "Scooter", "SUV", "Electric"],
    pricing: { Car: 30, Bike: 10, Scooter: 10, SUV: 45, Electric: 25 },
    amenities: ["Residential Area", "CCTV", "Security Guard", "Valet Service"],
    coordinates: { lat: 19.1045, lng: 72.8312 },
    operatingHours: "24/7",
    contactNumber: "+91-9876543220",
    isActive: true,
    rating: 3.8,
    reviews: 290
  },
  {
    id: "vile_parle_004",
    locationId: "VIL_004",
    name: "Vile Parle East Metro Parking",
    area: "Vile Parle",
    subArea: "Vile Parle East",
    address: "Near Vile Parle East Metro Station, Mumbai 400057",
    totalSpots: 130,
    availableSpots: 42,
    floors: ["Ground Floor", "Floor 1"],
    vehicleTypes: ["Car", "Bike", "Scooter", "SUV", "Electric"],
    pricing: { Car: 38, Bike: 15, Scooter: 15, SUV: 55, Electric: 33 },
    amenities: ["Metro Connectivity", "CCTV", "Security Guard",  "Valet Service"],
    coordinates: { lat: 19.1064, lng: 72.8421 },
    operatingHours: "5:00 AM - 12:00 AM",
    contactNumber: "+91-9876543221",
    isActive: true,
    rating: 4.2,
    reviews: 678
  }
];

// Helper functions for location management
const locationHelpers = {
  // Get all locations
  getAllLocations: () => {
    console.log("🔍 Getting all locations, total:", mumbaiParkingLocations.length);
    return mumbaiParkingLocations.filter(loc => loc.isActive);
  },
  
  // Get locations by area
  getLocationsByArea: (area) => {
    console.log(`🔍 Helper: Searching for locations in area: "${area}"`);
    const filtered = mumbaiParkingLocations.filter(
      location => location.area.toLowerCase() === area.toLowerCase() && location.isActive
    );
    console.log(`📋 Helper: Found ${filtered.length} locations in ${area}:`, filtered.map(l => l.name));
    return filtered;
  },
  
  // Get location by ID
  getLocationById: (id) => {
    return mumbaiParkingLocations.find(loc => (loc.id === id || loc.locationId === id) && loc.isActive);
  },
  
  // Search locations
  searchLocations: (query) => {
    return mumbaiParkingLocations.filter(location => 
      (location.name.toLowerCase().includes(query.toLowerCase()) ||
       location.area.toLowerCase().includes(query.toLowerCase()) ||
       location.subArea.toLowerCase().includes(query.toLowerCase()) ||
       location.address.toLowerCase().includes(query.toLowerCase())) && 
      location.isActive
    );
  },

  // Validate pricing consistency
  validatePricing: () => {
    const requiredVehicleTypes = ["Car", "Bike", "Scooter", "SUV", "Electric"];
    const issues = [];
    
    mumbaiParkingLocations.forEach(location => {
      requiredVehicleTypes.forEach(vehicleType => {
        if (!location.pricing[vehicleType]) {
          issues.push(`${location.name}: Missing pricing for ${vehicleType}`);
        }
      });
    });
    
    if (issues.length === 0) {
      console.log(" All locations have complete pricing information");
    } else {
      console.log(" Pricing validation issues:", issues);
    }
    
    return issues;
  },

  // Get statistics
  getStatistics: () => {
    const stats = {
      totalLocations: mumbaiParkingLocations.length,
      activeLocations: mumbaiParkingLocations.filter(loc => loc.isActive).length,
      totalSpots: mumbaiParkingLocations.reduce((sum, loc) => sum + loc.totalSpots, 0),
      totalAvailableSpots: mumbaiParkingLocations.reduce((sum, loc) => sum + loc.availableSpots, 0),
      areaBreakdown: {
        Andheri: mumbaiParkingLocations.filter(loc => loc.area === 'Andheri').length,
        Juhu: mumbaiParkingLocations.filter(loc => loc.area === 'Juhu').length,
        'Vile Parle': mumbaiParkingLocations.filter(loc => loc.area === 'Vile Parle').length
      },
      averageRating: (mumbaiParkingLocations.reduce((sum, loc) => sum + loc.rating, 0) / mumbaiParkingLocations.length).toFixed(1),
      totalReviews: mumbaiParkingLocations.reduce((sum, loc) => sum + loc.reviews, 0)
    };
    
    console.log("📊 Location Statistics:", stats);
    return stats;
  }
};

// Validation on module load
locationHelpers.validatePricing();

module.exports = {
  locations: mumbaiParkingLocations,
  helpers: locationHelpers
};
