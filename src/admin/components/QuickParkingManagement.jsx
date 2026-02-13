import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  MapPin, Car, Users, DollarSign, RefreshCw, 
  Plus, Minus, Clock, Phone, Hash, CheckCircle, XCircle
} from 'lucide-react';
import axios from 'axios';

const QuickParkingManagement = () => {
  const [locations, setLocations] = useState([]);
  const [analytics, setAnalytics] = useState({});
  const [activeBookings, setActiveBookings] = useState([]);
  const [loading, setLoading] = useState(false);

  const vehicleTypes = ['Car', 'Bike', 'Scooter', 'SUV', 'Electric'];

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 15000); // Auto-refresh every 15 seconds
    return () => clearInterval(interval);
  }, []);

  //  Correct URLs that match your admin.js routes
// In QuickParkingManagement.jsx, update the fetchData function
const fetchData = async () => {
  try {
    setLoading(true);
    
    //  Get real data from backend
    const [locationsRes, bookingsRes] = await Promise.all([
      axios.get('http://localhost:5000/api/admin/locations?adminToken=QUICKPARK_ADMIN_2025'),
      axios.get('http://localhost:5000/api/admin/bookings?adminToken=QUICKPARK_ADMIN_2025')
    ]);
    
    if (locationsRes.data.success || locationsRes.data.locations) {
      const locations = locationsRes.data.locations || [];
      const bookings = bookingsRes.data?.bookings || [];
      
      //  Calculate REAL occupancy for each location
      const locationsWithRealOccupancy = locations.map(location => {
        // Count actual bookings for this location
        const locationBookings = bookings.filter(booking => 
          booking.locationId === location.locationId && 
          ['active', 'confirmed', 'pending'].includes(booking.status)
        );
        
        // Calculate real available spots
        const realAvailableSpots = {};
        const realOccupiedSpots = {};
        
        Object.keys(location.totalSpots).forEach(vehicleType => {
          const totalForType = location.totalSpots[vehicleType] || 0;
          const bookedForType = locationBookings.filter(b => b.vehicleType === vehicleType).length;
          
          realOccupiedSpots[vehicleType] = bookedForType;
          realAvailableSpots[vehicleType] = totalForType - bookedForType;
        });
        
        return {
          ...location,
          availableSpots: realAvailableSpots,
          occupiedSpots: realOccupiedSpots,
          // Calculate real occupancy percentage
          realOccupancyRate: Math.round(
            (Object.values(realOccupiedSpots).reduce((a, b) => a + b, 0) / 
             Object.values(location.totalSpots).reduce((a, b) => a + b, 0)) * 100
          ) || 0
        };
      });
      
      setLocations(locationsWithRealOccupancy);
      
      //  Calculate summary from same data
      const totalSpots = locations.reduce((sum, loc) => 
        sum + Object.values(loc.totalSpots).reduce((a, b) => a + b, 0), 0);
      const occupiedSpots = bookings.filter(b => 
        ['active', 'confirmed', 'pending'].includes(b.status)).length;
      
      setAnalytics({
        totalSpots,
        availableSpots: totalSpots - occupiedSpots,
        occupiedSpots,
        utilizationRate: `${Math.round((occupiedSpots / totalSpots) * 100)}%`
      });
    }
    
  } catch (error) {
    console.error(' Error fetching data:', error);
  } finally {
    setLoading(false);
  }
};




  const quickBook = async (locationId, vehicleType, locationName) => {
    //  DECLARE VARIABLES LOCALLY
    const customerName = prompt(`Book ${vehicleType} slot at ${locationName}\n\nEnter customer name:`);
    if (!customerName) return;
    
    const customerPhone = prompt('Enter phone number:');
    if (!customerPhone) return;
    
    const vehicleNumber = prompt('Enter vehicle number:');
    if (!vehicleNumber) return;

    try {
      const response = await axios.post('http://localhost:5000/api/admin/realtime-slots/quick-book?adminToken=QUICKPARK_ADMIN_2025', {
        locationId,
        vehicleType,
        customerName,
        customerPhone,
        vehicleNumber,
        duration: 2
      });

      if (response.data.success) {
        alert(` ${vehicleType} slot booked!\n` +
              `Customer: ${customerName}\n` +
              `Total Cost: ₹${response.data.totalCost}\n` +
              `Remaining ${vehicleType} slots: ${response.data.remainingSlots}`);
        fetchData(); // Refresh data
      }
    } catch (error) {
      alert(' ' + (error.response?.data?.message || 'Failed to book slot'));
    }
  };

  const releaseSlot = async (booking) => {
    const customerName = booking.valetInfo?.driverName || 'Unknown';
    if (!window.confirm(`Release ${booking.vehicleType} for ${customerName}?`)) return;

    try {
      const response = await axios.post(`http://localhost:5000/api/admin/realtime-slots/release/${booking._id}?adminToken=QUICKPARK_ADMIN_2025`);

      if (response.data.success) {
        alert(` Slot released!\n` +
              `Revenue: ₹${response.data.revenue}\n` +
              `Available ${booking.vehicleType} slots: ${response.data.availableSlots}`);
        fetchData(); // Refresh data
      }
    } catch (error) {
      alert(' ' + (error.response?.data?.message || 'Failed to release slot'));
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            🅿️ Quick Parking Management
            {loading && <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>}
          </h1>
          <p className="text-gray-600 mt-2">
            Real-time availability • {locations.length} locations • Last updated: {new Date().toLocaleTimeString()}
          </p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={fetchData}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </motion.button>
      </div>

      {/* Analytics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <motion.div 
          className="bg-white p-6 rounded-lg shadow-md border-l-4 border-blue-500"
          animate={{ scale: [1, 1.02, 1] }}
          transition={{ duration: 2, repeat: Infinity, repeatType: "reverse" }}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Total Spots</p>
              <p className="text-2xl font-bold text-gray-900">{analytics.totalSpots || 0}</p>
            </div>
            <Car className="w-8 h-8 text-blue-500" />
          </div>
        </motion.div>

        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-green-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Available</p>
              <p className="text-2xl font-bold text-green-600">{analytics.availableSpots || 0}</p>
            </div>
            <CheckCircle className="w-8 h-8 text-green-500" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-red-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Occupied</p>
              <p className="text-2xl font-bold text-red-600">{analytics.occupiedSpots || 0}</p>
            </div>
            <XCircle className="w-8 h-8 text-red-500" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-purple-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Utilization</p>
              <p className="text-2xl font-bold text-purple-600">{analytics.utilizationRate || 0}%</p>
            </div>
            <DollarSign className="w-8 h-8 text-purple-500" />
          </div>
        </div>
      </div>

      {/* Locations Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 mb-8">
        {locations.map(location => (
          <div key={location.locationId} className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center gap-2 mb-6">
              <MapPin className="w-5 h-5 text-blue-600" />
              <h3 className="text-xl font-bold text-gray-900">{location.name}</h3>
              <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-sm">
                {location.area}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {vehicleTypes.map(vehicleType => {
                const total = location.totalSpots[vehicleType];
                const available = location.availableSpots[vehicleType];
                const occupied = total - available;
                const percentage = total > 0 ? ((occupied / total) * 100) : 0;

                return (
                  <div key={vehicleType} className="border border-gray-200 rounded-lg p-4 hover:shadow-sm transition-shadow">
                    <div className="flex justify-between items-center mb-3">
                      <div className="flex items-center gap-3">
                        <Car className="w-5 h-5 text-gray-600" />
                        <div>
                          <span className="font-medium text-gray-900 text-lg">{vehicleType}</span>
                          <div className="text-sm text-gray-500">₹{location.pricing[vehicleType]}/hr</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <div className="text-sm font-medium text-gray-700">
                            {occupied}/{total}
                          </div>
                          <div className={`text-xs ${available > 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {available} available
                          </div>
                        </div>
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => quickBook(location.locationId, vehicleType, location.name)}
                          disabled={available <= 0}
                          className={`p-2 rounded-full transition-colors ${
                            available > 0
                              ? 'bg-green-500 text-white hover:bg-green-600 shadow-md'
                              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                          }`}
                          title={available > 0 ? `Book ${vehicleType} slot` : 'No slots available'}
                        >
                          <Plus className="w-5 h-5" />
                        </motion.button>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="w-full bg-gray-200 rounded-full h-3">
                        <motion.div 
                          className={`h-3 rounded-full transition-all duration-500 ${
                            percentage > 90 ? 'bg-red-500' : 
                            percentage > 70 ? 'bg-yellow-500' : 'bg-green-500'
                          }`}
                          initial={{ width: 0 }}
                          animate={{ width: `${percentage}%` }}
                          transition={{ duration: 1 }}
                        ></motion.div>
                      </div>
                      <div className="flex justify-between text-xs text-gray-600">
                        <span>{percentage.toFixed(1)}% occupied</span>
                        <span>{available} spots free</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Active Bookings */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
          <Clock className="w-5 h-5 text-orange-600" />
          Active Bookings ({activeBookings.length})
        </h3>
        
        {activeBookings.length === 0 ? (
          <div className="text-center py-12">
            <Car className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No active bookings</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {activeBookings.slice(0, 9).map(booking => (
              <motion.div 
                key={booking._id} 
                className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                whileHover={{ scale: 1.02 }}
              >
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h4 className="font-medium text-gray-900">
                      {booking.valetInfo?.driverName || 'Walk-in Customer'}
                    </h4>
                    <p className="text-sm text-gray-600 flex items-center gap-1">
                      <Phone className="w-3 h-3" />
                      {booking.valetInfo?.contactNumber || 'No phone'}
                    </p>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    booking.vehicleType === 'Car' ? 'bg-blue-100 text-blue-800' :
                    booking.vehicleType === 'SUV' ? 'bg-purple-100 text-purple-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {booking.vehicleType}
                  </span>
                </div>
                
                <div className="space-y-1 mb-4">
                  <p className="text-sm text-gray-600">{booking.locationName}</p>
                  <p className="text-sm text-gray-600 flex items-center gap-1">
                    <Hash className="w-3 h-3" />
                    {booking.valetInfo?.carNumber || 'No vehicle number'}
                  </p>
                  <p className="text-sm font-medium text-green-600">₹{booking.totalCost}</p>
                </div>
                
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => releaseSlot(booking)}
                  className="w-full bg-red-500 text-white py-2 px-4 rounded-lg text-sm font-medium hover:bg-red-600 transition-colors flex items-center justify-center gap-2"
                >
                  <Minus className="w-4 h-4" />
                  Release Slot
                </motion.button>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default QuickParkingManagement;
