import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
   MapPin, Car, Building2, CalendarDays, Clock, 
  ShieldCheck, Star, Calculator, ArrowLeft, CheckCircle, XCircle, Repeat
} from "lucide-react";
import { FaCarSide, FaMotorcycle } from 'react-icons/fa';
import { MdElectricCar, MdDirectionsCar } from 'react-icons/md';
import { GiScooter } from 'react-icons/gi';
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import logoImg from "../assets/logo.jpg";

function Booking() {
  const navigate = useNavigate();

  const user = localStorage.getItem("user")
    ? JSON.parse(localStorage.getItem("user"))
    : null;

  const userId = user?.id || "user123";

  const [form, setForm] = useState({
    location: "",
    locationId: "",
    floor: "",
    vehicleType: "",
    date: "",
    timeFrom: "",
    timeTo: "",
    valet: false,
    specificSpot: "",
    recurring: false,
    recurringType: "weekly"
  });

  const [error, setError] = useState("");
  const [estimatedCost, setEstimatedCost] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Location-related states
  const [areaLocations, setAreaLocations] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [selectedArea, setSelectedArea] = useState("");
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [showCostModal, setShowCostModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Professional vehicle options - UPDATED to be dynamic
  const getVehicleOptions = () => [
    { 
      type: "Car", 
      icon: <MdDirectionsCar className="w-12 h-12" />, 
      price: selectedLocation?.pricing?.Car || 50 
    },
    { 
      type: "Bike", 
      icon: <FaMotorcycle className="w-12 h-12" />, 
      price: selectedLocation?.pricing?.Bike || 20 
    },
    { 
      type: "Scooter", 
      icon: <GiScooter className="w-12 h-12" />, 
      price: selectedLocation?.pricing?.Scooter || 20 
    },
    { 
      type: "Electric", 
      icon: <MdElectricCar className="w-12 h-12" />, 
      price: selectedLocation?.pricing?.Electric || 40 
    },
    { 
      type: "SUV", 
      icon: <FaCarSide className="w-12 h-12" />, 
      price: selectedLocation?.pricing?.SUV || 60 
    }
  ];

  // Professional area cards with clean icons
  const quickAreas = [
    { 
      name: "Andheri", 
      icon: "🏢", 
      subtitle: "Malls, Metro, Airport",
      gradient: "from-blue-200 via-blue-300 to-blue-400",
      hoverGradient: "from-blue-300 via-blue-400 to-blue-500"
    },
    { 
      name: "Juhu", 
      icon: "🏖️", 
      subtitle: "Beach, Hotels, Shopping",
      gradient: "from-green-200 via-green-300 to-green-400",
      hoverGradient: "from-green-300 via-green-400 to-green-500"
    },
    { 
      name: "Vile Parle", 
      icon: "🚉", 
      subtitle: "Station, Markets, Residential",
      gradient: "from-purple-200 via-purple-300 to-purple-400",
      hoverGradient: "from-purple-300 via-purple-400 to-purple-500"
    }
  ];

  //  Fixed: Restore from localStorage on component mount
  useEffect(() => {
    const savedLocation = localStorage.getItem('selectedParkingLocation');
    
    if (savedLocation && !selectedLocation) {
      try {
        const parsedLocation = JSON.parse(savedLocation);
        
        console.log('🔍 Attempting to restore:', parsedLocation);
        
        if (parsedLocation?.name && parsedLocation?.pricing) {
          const locationId = parsedLocation.locationId || parsedLocation.id || parsedLocation._id;
          
          if (locationId) {
            setSelectedLocation(parsedLocation);
            setForm(prev => ({
              ...prev,
              location: parsedLocation.name,
              locationId: locationId
            }));
          } else {
            console.log(' No valid locationId found');
            localStorage.removeItem('selectedParkingLocation');
            setError("Selected parking location not found. Please select a location again.");
          }
        }
      } catch (error) {
        console.error(' localStorage restore failed:', error);
        localStorage.removeItem('selectedParkingLocation');
        setError("Selected parking location not found. Please select a location again.");
      }
    }
  }, [selectedLocation]);

  // Calculate cost function
  const calculateEstimatedCost = useCallback(() => {
    console.log("🧮 Calculating cost with:", form, selectedLocation);
    
    if (!form.timeFrom || !form.timeTo || !form.vehicleType || !selectedLocation) {
      setEstimatedCost(0);
      return;
    }

    const from = new Date(`${form.date}T${form.timeFrom}`);
    const to = new Date(`${form.date}T${form.timeTo}`);

    if (to <= from) {
      setEstimatedCost(0);
      return;
    }

    const hours = Math.ceil((to - from) / (1000 * 60 * 60));
    
    // Get actual rate from selected location's pricing
    let rate = selectedLocation.pricing?.[form.vehicleType] || 
               selectedLocation.pricing?.Car || 
               50;
    
    console.log(`💰 Using rate: ₹${rate}/hr for ${form.vehicleType} at ${selectedLocation.name}`);
    
    const valetFee = form.valet ? 100 : 0;
    const baseCost = hours * rate;
    const subtotal = baseCost + valetFee;
    
    //  FIXED: Apply recurring discount to subtotal
    const finalTotal = form.recurring ? Math.round(subtotal * 0.9) : subtotal;

    console.log(`📊 Cost breakdown: ${hours}h × ₹${rate} = ₹${baseCost}, + ₹${valetFee} valet = ₹${subtotal}, recurring: ${form.recurring ? '10% off' : 'none'} = ₹${finalTotal}`);
    
    setEstimatedCost(finalTotal);
  }, [form, selectedLocation]);

  //  ADD form.recurring TO DEPENDENCY ARRAY
  useEffect(() => {
    if (form.timeFrom && form.timeTo && form.vehicleType) {
      calculateEstimatedCost();
    }
  }, [form.timeFrom, form.timeTo, form.vehicleType, form.valet, form.recurring, selectedLocation, calculateEstimatedCost]);

  // Handle area selection
  const handleAreaSelect = async (area) => {
    try {
      setIsLoading(true);
      setSelectedArea(area);
      setError("");
      
      console.log(`🔍 Searching for locations in ${area}...`);
      
      const response = await axios.get(`http://localhost:5000/api/locations/area/${area}`);
      console.log(`📋 API Response for ${area}:`, response.data);
      
      if (response.data.success && response.data.locations && response.data.locations.length > 0) {
        setAreaLocations(response.data.locations);
        setShowLocationModal(true);
        console.log(' Modal should show with', response.data.locations.length, 'locations');
      } else {
        console.log(' Condition failed - showing error');
        setError(`No parking locations found in ${area}. Our locations data might be updating. Please try again in a moment.`);
      }
    } catch (error) {
      console.error(` Error fetching ${area} locations:`, error);
      if (error.response?.status === 404) {
        setError(`${area} locations are not available yet. We're expanding to this area soon!`);
      } else if (error.code === 'ERR_NETWORK') {
        setError("Cannot connect to the server. Please check if the backend is running on http://localhost:5000");
      } else {
        setError(`Failed to load ${area} locations. Please check your connection and try again.`);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Clear location function
  const clearSelectedLocation = () => {
    setSelectedLocation(null);
    localStorage.removeItem('selectedParkingLocation');
    setForm(prev => ({
      ...prev,
      location: "",
      locationId: ""
    }));
    console.log('🗑️ Cleared selected location');
  };

  // Handle location selection
  const handleLocationSelect = (location) => {
    console.log('🔍 Selecting location:', location);
    
    if (!location || !location.name || !(location.locationId || location.id || location._id)) {
      setError("Invalid location data. Please try selecting again.");
      return;
    }

    setSelectedLocation(location);
    setForm(prev => ({ 
      ...prev, 
      location: location.name,
      locationId: location.locationId || location.id || location._id
    }));
    
    localStorage.setItem('selectedParkingLocation', JSON.stringify(location));
    console.log('💾 Saved to localStorage:', JSON.parse(localStorage.getItem('selectedParkingLocation')));
    
    setShowLocationModal(false);
    setError("");
    console.log(' Selected and saved location:', location.name);
  };

  // Enhanced form validation with debugging
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");  
    setIsSubmitting(true);

    console.log('🎯 Form submission - selectedLocation:', selectedLocation);
    console.log('🎯 Form submission - form.locationId:', form.locationId);

    // Enhanced validation with helpful messages
    if (!selectedLocation) {
      console.log(' No selectedLocation found');
      setError(
        <div>
          <p className="font-semibold mb-2">No parking location selected</p>
          <p className="text-sm">
            Click on <strong>Andheri</strong>, <strong>Juhu</strong>, or <strong>Vile Parle</strong> above to browse available parking locations.
          </p>
        </div>
      );
      setIsSubmitting(false);
      return;
    }

    if (!selectedLocation.name || !(selectedLocation.locationId || selectedLocation.id || selectedLocation._id)) {
      setError("Location data is incomplete. Please select your parking location again.");
      clearSelectedLocation();
      setIsSubmitting(false);
      return;
    }

    if (!form.locationId) {
      setError("Location ID is missing. Please select your parking location again.");
      setIsSubmitting(false);
      return;
    }

    if (!form.vehicleType) {
      setError("Please select a vehicle type to continue.");
      setIsSubmitting(false);
      return;
    }

    if (!form.date || !form.timeFrom || !form.timeTo) {
      setError("Please fill in all required fields: date, start time, and end time.");
      setIsSubmitting(false);
      return;
    }

    // Validation
    const from = new Date(`${form.date}T${form.timeFrom}`);
    const to = new Date(`${form.date}T${form.timeTo}`);
    const now = new Date();
    
    if (from < now) {
      setError("Booking time cannot be in the past.");
      setIsSubmitting(false);
      return;
    }

    if (to <= from) {
      setError("End time must be after start time.");
      setIsSubmitting(false);
      return;
    }

    const duration = Math.ceil((to - from) / (1000 * 60 * 60));

    if (duration <= 0) {
      setError("Invalid booking duration. Please check your time selection.");
      setIsSubmitting(false);
      return;
    }
  
    const bookingData = {
      locationId: form.locationId,
      vehicleType: form.vehicleType,
      date: form.date,
      timeFrom: form.timeFrom,
      timeTo: form.timeTo,
      userId: userId,
      userDetails: {
        name: user?.name || 'Anonymous User',
        phone: user?.phone || '',
        vehicleNumber: user?.vehicleNumber || 'Unknown'
      },
      recurring: form.recurring,
      recurringType: form.recurringType    
};
    console.log("📝 Booking data being sent:", bookingData);

    try {
      const res = await axios.post("http://localhost:5000/api/bookings/book", bookingData);
      
      // In your Booking.jsx handleSubmit success block:
if (res.data.success) {
  console.log(" Booking successful:", res.data);

  const actualRate = selectedLocation?.pricing?.[form.vehicleType] || 50;
  const hours = Math.ceil((to - from) / (1000 * 60 * 60));
const navigationData = {
  booking: {
    ...res.data.booking,
    location: selectedLocation?.name || form.location,
    locationName: selectedLocation?.name || form.location,
    vehicleType: form.vehicleType,
    date: form.date,
    timeFrom: form.timeFrom,
    timeTo: form.timeTo,
    recurring: res.data.booking.recurring,         // <-- Use backend value
    recurringType: res.data.booking.recurringType, // <-- Use backend value
    valet: form.valet,
    baseRate: actualRate,
    hourlyRate: actualRate,
    duration: hours,
    totalCost: res.data.booking.totalCost
  },
  vehicleType: form.vehicleType,
  date: form.date,
  timeFrom: form.timeFrom,
  timeTo: form.timeTo,
  valet: form.valet,
  location: selectedLocation?.name || form.location,
  totalCost: res.data.booking.totalCost,
  remainingSlots: res.data.remainingSlots
};

  console.log("🧭 Navigating with data:", navigationData);

  // Navigate based on valet selection
  if (form.valet) {
    navigate("/valet", { state: navigationData });
  } else {
    navigate("/payment", { state: navigationData });
  }
}
}catch (err) {
  console.error(" DETAILED booking error analysis:", {
    message: err.message,
    status: err.response?.status,
    statusText: err.response?.statusText,
    errorData: err.response?.data,
    requestData: bookingData,
    config: err.config,
    fullError: err
  });
  
  //  Show specific error messages instead of generic one
  let specificError = "Failed to create booking. Please try again.";
  
  if (err.response?.data?.message) {
    specificError = err.response.data.message;
  } else if (err.response?.status === 400) {
    specificError = "Invalid booking data. Please check all fields and try again.";
  } else if (err.response?.status === 404) {
    specificError = "Booking service not found. Please try again later.";
  } else if (err.response?.status === 500) {
    specificError = "Server error. Please try again in a few minutes.";
  } else if (err.code === 'ECONNABORTED') {
    specificError = "Request timeout. Please check your connection.";
  } else if (!err.response) {
    specificError = "Cannot connect to server. Please check if the backend is running.";
  }
  
  setError(specificError);
} finally {
  setIsSubmitting(false);
}   
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-purple-100">
      
      {/* Professional Header */}
      <div className="bg-white/90 backdrop-blur-sm shadow-sm border-b border-indigo-200">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate("/")}
                className="p-3 text-indigo-700 hover:bg-indigo-50 rounded-xl transition-all"
              >
                <ArrowLeft className="w-6 h-6" />
              </motion.button>
              <div className="flex items-center gap-3">
                <img 
                  src={logoImg} 
                  alt="QuickPark Logo" 
                  className="w-12 h-12 object-contain"
                />
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">QuickPark Booking</h1>
                  <p className="text-gray-600 mt-1">Find and book your perfect parking spot in Mumbai</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        
        {/* Professional Area Selection */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="text-center mb-8">
            <h2 className="text-4xl font-bold text-gray-900 mb-3">Choose Your Area</h2>
            <p className="text-lg text-gray-600">Select from popular Mumbai locations</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {quickAreas.map((area) => (
              <motion.div
                key={area.name}
                whileHover={{ scale: 1.05, y: -10 }}
                whileTap={{ scale: 0.98 }}
                className="relative overflow-hidden group"
              >
                <div
                  onClick={() => handleAreaSelect(area.name)}
                  className={`cursor-pointer p-8 rounded-3xl bg-gradient-to-br ${area.gradient} text-gray-700 shadow-xl hover:shadow-2xl transition-all duration-500 ${
                    selectedArea === area.name ? 'ring-4 ring-indigo-300 shadow-2xl' : ''
                  } group-hover:bg-gradient-to-br group-hover:${area.hoverGradient}`}
                >
                  <div className="flex items-center justify-between mb-6">
                    <div className="text-indigo-600">
                      {area.icon}
                    </div>
                    {isLoading && selectedArea === area.name ? (
                      <div className="animate-spin rounded-full h-8 w-8 border-3 border-indigo-600 border-t-transparent"></div>
                    ) : (
                      <MapPin className="w-8 h-8 text-gray-600 group-hover:text-gray-700" />
                    )}
                  </div>
                  
                  <h3 className="text-3xl font-bold mb-3 text-gray-800">{area.name}</h3>
                  <p className="text-gray-600 mb-6 text-lg">{area.subtitle}</p>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500 font-medium">Tap to explore locations</span>
                    <div className="px-4 py-2 bg-white/30 rounded-full text-sm font-medium text-gray-700">
                      Available Now
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Enhanced Error Display */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              className="mb-8 p-6 bg-gradient-to-r from-red-50 to-pink-50 border-l-4 border-red-400 rounded-xl flex items-center gap-4 shadow-lg"
            >
              <XCircle className="w-6 h-6 text-red-500 flex-shrink-0" />
              <div className="flex-1">
                <div className="text-red-700 font-medium">{error}</div>
                <button 
                  onClick={() => setError("")}
                  className="text-red-600 text-sm underline hover:text-red-700 mt-1"
                >
                  Dismiss
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Enhanced Selected Location Card */}
        {selectedLocation && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-8 p-8 bg-gradient-to-r from-emerald-50 via-blue-50 to-purple-50 rounded-3xl shadow-xl border border-emerald-200"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-4 mb-4">
                  <CheckCircle className="w-8 h-8 text-emerald-500" />
                  <h3 className="text-2xl font-bold text-gray-900">{selectedLocation.name}</h3>
                </div>
                
                <p className="text-gray-600 mb-6 text-lg">{selectedLocation.address}</p>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-6">
                  <div className="flex items-center gap-3">
                    <Star className="w-5 h-5 text-yellow-500" />
                    <div>
                      <div className="font-semibold text-gray-900">{selectedLocation.rating || 4.5}/5</div>
                      <div className="text-sm text-gray-600">{selectedLocation.reviews || 100} reviews</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Car className="w-5 h-5 text-emerald-500" />
                    <div>
                      <div className="font-semibold text-gray-900">Available</div>
                      <div className="text-sm text-gray-600">spots available</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Calculator className="w-5 h-5 text-blue-500" />
                    <div>
                      <div className="font-semibold text-gray-900">₹{selectedLocation.pricing?.Car || 50}/hr</div>
                      <div className="text-sm text-gray-600">starting price</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Clock className="w-5 h-5 text-purple-500" />
                    <div>
                      <div className="font-semibold text-gray-900">00:00am - 11:39pm</div>
                      <div className="text-sm text-gray-600">operating hours</div>
                    </div>
                  </div>
                </div>
                
                <div className="flex flex-wrap gap-3">
                  {selectedLocation.amenities?.slice(0, 6).map((amenity, idx) => (
                    <span key={idx} className="px-4 py-2 bg-white/60 text-gray-700 text-sm rounded-full font-medium">
                      {amenity}
                    </span>
                  ))}
                </div>
              </div>
              
              <div className="flex gap-2">
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={clearSelectedLocation}
                  className="p-3 text-gray-400 hover:text-orange-500 transition-colors rounded-xl hover:bg-white/50"
                  title="Change location"
                >
                  <Repeat className="w-6 h-6" />
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={clearSelectedLocation}
                  className="p-3 text-gray-400 hover:text-red-500 transition-colors rounded-xl hover:bg-white/50"
                  title="Remove location"
                >
                  <XCircle className="w-8 h-8" />
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Full Screen Booking Form */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-3">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl p-10"
            >
              <h3 className="text-3xl font-bold text-gray-900 mb-8 flex items-center gap-3">
                <Building2 className="w-8 h-8 text-indigo-600" />
                Booking Details
              </h3>

              <form onSubmit={handleSubmit} className="space-y-8">
                
                {/* Professional Vehicle Selection */}
                <div>
                  <label className="block text-lg font-semibold text-gray-700 mb-4">
                    Choose Your Vehicle
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                    {getVehicleOptions().map((vehicle) => (
                      <motion.div
                        key={vehicle.type}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setForm(prev => ({ ...prev, vehicleType: vehicle.type }))}
                        className={`cursor-pointer p-6 rounded-2xl border-3 transition-all ${
                          form.vehicleType === vehicle.type
                            ? 'border-indigo-500 bg-indigo-50 shadow-lg scale-105'
                            : 'border-gray-200 hover:border-indigo-300 hover:bg-indigo-25'
                        }`}
                      >
                        <div className="text-center">
                          <div className={`flex justify-center mb-3 ${
                            form.vehicleType === vehicle.type ? 'text-indigo-600' : 'text-gray-600'
                          }`}>
                            {vehicle.icon}
                          </div>
                          <div className="text-lg font-medium text-gray-900">{vehicle.type}</div>
                          <div className="text-sm text-gray-600 mt-1">₹{vehicle.price}/hr</div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>

                {/* Date and Time */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-lg font-semibold text-gray-700 mb-3">Date</label>
                    <div className="relative">
                      <CalendarDays className="absolute left-4 top-4 text-indigo-400 w-6 h-6" />
                      <input
                        type="date"
                        name="date"
                        value={form.date}
                        onChange={handleChange}
                        min={new Date().toISOString().split('T')[0]}
                        required
                        className="w-full pl-14 pr-4 py-4 border-2 border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-lg"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-lg font-semibold text-gray-700 mb-3">From Time</label>
                    <div className="relative">
                      <Clock className="absolute left-4 top-4 text-indigo-400 w-6 h-6" />
                      <input
                        type="time"
                        name="timeFrom"
                        value={form.timeFrom}
                        onChange={handleChange}
                        required
                        className="w-full pl-14 pr-4 py-4 border-2 border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-lg"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-lg font-semibold text-gray-700 mb-3">To Time</label>
                    <div className="relative">
                      <Clock className="absolute left-4 top-4 text-indigo-400 w-6 h-6" />
                      <input
                        type="time"
                        name="timeTo"
                        value={form.timeTo}
                        onChange={handleChange}
                        required
                        className="w-full pl-14 pr-4 py-4 border-2 border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-lg"
                      />
                    </div>
                  </div>
                </div>

                {/* Floor Selection */}
                {selectedLocation && selectedLocation.floors && (
                  <div>
                    <label className="block text-lg font-semibold text-gray-700 mb-4">Floor</label>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {selectedLocation.floors.map((floor) => (
                        <motion.div
                          key={floor}
                          whileHover={{ scale: 1.03 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => setForm(prev => ({ ...prev, floor }))}
                          className={`cursor-pointer p-4 rounded-xl border-2 text-center transition-all ${
                            form.floor === floor
                              ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                              : 'border-gray-200 hover:border-indigo-300'
                          }`}
                        >
                          <Building2 className="w-6 h-6 mx-auto mb-2" />
                          <div className="text-sm font-medium">{floor}</div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Additional Services */}
                <div className="space-y-6 p-8 bg-gradient-to-r from-slate-50 to-indigo-50 rounded-2xl border border-indigo-200">
                  <h4 className="text-xl font-semibold text-gray-900">Additional Services</h4>
                  
                  <motion.label
                    whileHover={{ scale: 1.02 }}
                    className="flex items-center gap-6 cursor-pointer p-6 bg-white/80 rounded-2xl border-2 border-gray-200 hover:border-indigo-300 transition-all"
                  >
                    <input
                      type="checkbox"
                      name="valet"
                      checked={form.valet}
                      onChange={handleChange}
                      className="w-6 h-6 text-indigo-600 rounded-lg focus:ring-indigo-500"
                    />
                    <ShieldCheck className="w-8 h-8 text-indigo-600" />
                    <div className="flex-1">
                      <div className="text-lg font-medium text-gray-900">Valet Parking Service</div>
                      <div className="text-gray-500 mt-1">We'll park your car for you - just drop and go! (+₹100)</div>
                    </div>
                  </motion.label>

                  <motion.label
                    whileHover={{ scale: 1.02 }}
                    className="flex items-center gap-6 cursor-pointer p-6 bg-white/80 rounded-2xl border-2 border-gray-200 hover:border-purple-300 transition-all"
                  >
                    <input
                      type="checkbox"
                      name="recurring"
                      checked={form.recurring}
                      onChange={handleChange}
                      className="w-6 h-6 text-purple-600 rounded-lg focus:ring-purple-500"
                    />
                    <Repeat className="w-8 h-8 text-purple-600" />
                    <div className="flex-1">
                      <div className="text-lg font-medium text-gray-900">Recurring Booking</div>
                      <div className="text-gray-500 mt-1">Book the same slot regularly - perfect for office commuters</div>
                    </div>
                  </motion.label>

                  {form.recurring && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="ml-20"
                    >
                      <select
                        name="recurringType"
                        value={form.recurringType}
                        onChange={handleChange}
                        className="px-4 py-3 border-2 border-gray-300 rounded-xl text-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                      >
                        <option value="daily">Daily (Mon-Fri)</option>
                        <option value="weekly">Weekly (Same day)</option>
                        <option value="monthly">Monthly (Same date)</option>
                      </select>
                    </motion.div>
                  )}
                </div>

                {/* Submit Button */}
                <motion.button
                  type="submit"
                  disabled={!selectedLocation || !form.vehicleType || !form.date || !form.timeFrom || !form.timeTo || isSubmitting}
                  whileHover={{ scale: isSubmitting ? 1 : 1.02 }}
                  whileTap={{ scale: isSubmitting ? 1 : 0.98 }}
                  className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-5 rounded-2xl hover:from-indigo-700 hover:to-purple-700 transition-all duration-300 flex items-center justify-center gap-4 text-xl font-semibold disabled:opacity-50 disabled:cursor-not-allowed shadow-xl disabled:hover:scale-100"
                >
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin rounded-full h-6 w-6 border-2 border-white border-t-transparent"></div>
                      Processing...
                    </>
                  ) : (
                    form.valet ? "Continue to Valet Details" : "Continue to Payment"
                  )}
                </motion.button>
              </form>
            </motion.div>
          </div>

          {/*  FIXED Enhanced Cost Summary - SINGLE VERSION ONLY */}
          <div className="lg:col-span-1">
            {estimatedCost > 0 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-gradient-to-b from-white via-emerald-50 to-blue-50 rounded-3xl shadow-2xl p-8 sticky top-6 border-2 border-emerald-200"
              >
                <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                  <Calculator className="w-8 h-8 text-emerald-600" />
                  Cost Summary
                </h3>
                
                <div className="space-y-4 mb-8">
                  {form.timeFrom && form.timeTo && (
                    <div className="flex justify-between items-center">
                      <span className="text-gray-700 text-lg">
                        Base Rate ({Math.ceil((new Date(`${form.date}T${form.timeTo}`) - new Date(`${form.date}T${form.timeFrom}`)) / (1000 * 60 * 60))}h)
                      </span>
                      <span className="font-semibold text-lg">
                        ₹{(selectedLocation?.pricing?.[form.vehicleType] || 50) * Math.ceil((new Date(`${form.date}T${form.timeTo}`) - new Date(`${form.date}T${form.timeFrom}`)) / (1000 * 60 * 60))}
                      </span>
                    </div>
                  )}
                  
                  {form.valet && (
                    <div className="flex justify-between items-center">
                      <span className="text-gray-700 text-lg">Valet Service</span>
                      <span className="font-semibold text-lg">₹100</span>
                    </div>
                  )}

                  <div className="flex justify-between items-center text-gray-600">
                    <span className="text-lg">Subtotal</span>
                    <span className="font-semibold text-lg">
                      ₹{form.timeFrom && form.timeTo ? 
                        ((selectedLocation?.pricing?.[form.vehicleType] || 50) * Math.ceil((new Date(`${form.date}T${form.timeTo}`) - new Date(`${form.date}T${form.timeFrom}`)) / (1000 * 60 * 60))) + (form.valet ? 100 : 0)
                        : 0}
                    </span>
                  </div>

                  {form.recurring && (
                    <div className="flex justify-between items-center text-emerald-600">
                      <span className="flex items-center gap-2">
                        <span>Recurring Discount</span>
                        <span className="text-xs bg-emerald-100 px-2 py-1 rounded">-10%</span>
                      </span>
                      <span>-₹{form.timeFrom && form.timeTo ? 
                        Math.round(((selectedLocation?.pricing?.[form.vehicleType] || 50) * Math.ceil((new Date(`${form.date}T${form.timeTo}`) - new Date(`${form.date}T${form.timeFrom}`)) / (1000 * 60 * 60)) + (form.valet ? 100 : 0)) * 0.1)
                        : 0}
                      </span>
                    </div>
                  )}
                  
                  {!form.recurring && (
                    <div className="flex justify-between items-center text-gray-500 text-sm">
                      <span>No recurring discount applied</span>
                      <span>₹0</span>
                    </div>
                  )}
                  
                  <hr className="border-gray-300 my-4" />
                  
                  <div className="flex justify-between text-2xl font-bold">
                    <span>Total Cost</span>
                    <span className="text-emerald-600">₹{estimatedCost}</span>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* Location Selection Modal */}
      <AnimatePresence>
        {showLocationModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50"
            onClick={() => setShowLocationModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl shadow-2xl max-w-6xl w-full max-h-[80vh] overflow-hidden"
            >
              <div className="p-6 border-b border-gray-200">
                <div className="flex justify-between items-center">
                  <h3 className="text-2xl font-bold text-gray-900">
                    Select Parking Location in {selectedArea}
                  </h3>
                  <button 
                    onClick={() => setShowLocationModal(false)}
                    className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
                  >
                    <XCircle className="w-8 h-8 text-gray-500" />
                  </button>
                </div>
              </div>
              
              <div className="p-8 overflow-y-auto max-h-[60vh]">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {areaLocations.map((location) => (
                    <motion.div
                      key={location.id || location.locationId}
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleLocationSelect(location)}
                      className="cursor-pointer p-8 border-2 border-gray-200 rounded-2xl hover:border-indigo-300 hover:shadow-xl transition-all group"
                    >
                      <div className="flex items-start justify-between mb-6">
                        <div className="flex-1">
                          <h4 className="font-bold text-gray-900 text-xl mb-2">{location.name}</h4>
                          <p className="text-gray-600 mb-1">{location.subArea || location.area}</p>
                          <p className="text-gray-500 text-sm">{location.address}</p>
                        </div>
                      </div>

                      <div className="text-right mb-4">
                        {form.vehicleType ? (
                          <div>
                            <div className="text-2xl font-bold text-emerald-600">
                              ₹{location.pricing?.[form.vehicleType] || location.pricing?.Car || 0}/hr
                            </div>
                            <div className="text-sm text-gray-500">
                              for {form.vehicleType}
                            </div>
                          </div>
                        ) : (
                          <div className="grid grid-cols-2 gap-2 text-sm">
                            <div>Car: ₹{location.pricing?.Car || 0}/hr</div>
                            <div>Bike: ₹{location.pricing?.Bike || 0}/hr</div>
                            <div>SUV: ₹{location.pricing?.SUV || 0}/hr</div>
                            <div>Electric: ₹{location.pricing?.Electric || 0}/hr</div>
                          </div>
                        )}
                      </div>

                      <div className="grid grid-cols-3 gap-6 mb-6 text-sm">
                        <div className="flex items-center gap-2">
                          <Star className="w-5 h-5 text-yellow-500" />
                          <span className="font-medium">{location.rating || 4.5}/5</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Car className="w-5 h-5 text-emerald-500" />
                          <span className="font-medium">Available</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="w-5 h-5 text-gray-500" />
                          <span className="text-xs font-medium">00:00am - 11:39pm</span>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2 mb-6">
                        {location.amenities?.slice(0, 4).map((amenity, idx) => (
                          <span key={idx} className="px-3 py-1 bg-indigo-50 text-indigo-700 text-xs rounded-full font-medium">
                            {amenity}
                          </span>
                        ))}
                        {location.amenities?.length > 4 && (
                          <span className="px-3 py-1 bg-gray-100 text-gray-600 text-xs rounded-full font-medium">
                            +{location.amenities.length - 4} more
                          </span>
                        )}
                      </div>

                      <motion.div 
                        className="p-4 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl text-center group-hover:from-indigo-100 group-hover:to-blue-50 transition-all"
                      >
                        <span className="text-indigo-700 font-semibold">Select This Location</span>
                      </motion.div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cost Detail Modal */}
      <AnimatePresence>
        {showCostModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50"
            onClick={() => setShowCostModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8"
            >
              <h3 className="text-2xl font-bold text-gray-900 mb-6">Cost Breakdown</h3>
              <div className="space-y-4 text-lg">
                <div className="flex justify-between">
                  <span>Duration:</span>
                  <span className="font-medium">
                    {form.timeFrom && form.timeTo ? 
                      Math.ceil((new Date(`${form.date}T${form.timeTo}`) - new Date(`${form.date}T${form.timeFrom}`)) / (1000 * 60 * 60)) 
                      : 0} hours
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 text-lg">Base Rate</span>
                  <span className="font-semibold text-lg">
                    ₹{selectedLocation?.pricing?.[form.vehicleType] || selectedLocation?.pricing?.Car || 50}/hr
                  </span>
                </div>

                {form.valet && (
                  <div className="flex justify-between">
                    <span>Valet Service:</span>
                    <span className="font-medium">₹100</span>
                  </div>
                )}
                {form.recurring && (
                  <div className="flex justify-between text-green-600">
                    <span>Recurring Discount:</span>
                    <span className="font-medium">-10%</span>
                  </div>
                )}
                <hr className="border-gray-300" />
                <div className="flex justify-between text-xl font-bold">
                  <span>Total:</span>
                  <span className="text-emerald-600">₹{estimatedCost}</span>
                </div>
              </div>
              <button
                onClick={() => setShowCostModal(false)}
                className="w-full mt-6 bg-indigo-600 text-white py-3 rounded-xl font-semibold"
              >
                Close
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default Booking;
