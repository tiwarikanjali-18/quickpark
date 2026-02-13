import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Car, CreditCard, ArrowLeft, 
  ShieldCheck, MapPin, CheckCircle,
  FileText, AlertCircle, Calendar
} from "lucide-react";
import { FaCarSide, FaMotorcycle } from 'react-icons/fa';
import { MdElectricCar, MdDirectionsCar } from 'react-icons/md';
import { GiScooter } from 'react-icons/gi';
import axios from "axios";

const ValetParking = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const booking = location.state?.booking;
  
  const [valetForm, setValetForm] = useState({
    vehicleNumber: "",
    vehicleModel: "",
    vehicleColor: "",
    driverName: "",
    contactNumber: "",
    alternateNumber: "",
    specialInstructions: "",
    dropoffTime: "",
    pickupTime: ""
  });
  
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});

  const vehicleIcons = {
    Car: <MdDirectionsCar className="w-8 h-8" />,
    Bike: <FaMotorcycle className="w-8 h-8" />,
    Scooter: <GiScooter className="w-8 h-8" />,
    Electric: <MdElectricCar className="w-8 h-8" />,
    SUV: <FaCarSide className="w-8 h-8" />
  };

  const vehicleConfig = {
    Car: {
      numberLabel: "Car Number",
      numberPlaceholder: "MH 01 AB 1234",
      modelLabel: "Car Model",
      modelPlaceholder: "Honda City, Toyota Innova",
      colorLabel: "Car Color"
    },
    Bike: {
      numberLabel: "Bike Number",
      numberPlaceholder: "MH 01 AB 1234",
      modelLabel: "Bike Model",
      modelPlaceholder: "Hero Splendor, Bajaj Pulsar",
      colorLabel: "Bike Color"
    },
    Scooter: {
      numberLabel: "Scooter Number", 
      numberPlaceholder: "MH 01 AB 1234",
      modelLabel: "Scooter Model",
      modelPlaceholder: "Honda Activa, TVS Jupiter",
      colorLabel: "Scooter Color"
    },
    Electric: {
      numberLabel: "Vehicle Number",
      numberPlaceholder: "MH 01 AB 1234",
      modelLabel: "Electric Vehicle Model", 
      modelPlaceholder: "Ather 450X, Ola S1 Pro",
      colorLabel: "Vehicle Color"
    },
    SUV: {
      numberLabel: "SUV Number",
      numberPlaceholder: "MH 01 AB 1234", 
      modelLabel: "SUV Model",
      modelPlaceholder: "Mahindra XUV700, Toyota Fortuner",
      colorLabel: "SUV Color"
    }
  };

  const vehicleColors = [
    "White", "Black", "Silver", "Red", "Blue", 
    "Grey", "Brown", "Green", "Yellow", "Orange", "Other"
  ];

  const validateVehicleNumber = (number) => {
    const indianFormat = /^[A-Z]{2}\s?\d{2}\s?[A-Z]{2}\s?\d{4}$/;
    return indianFormat.test(number.toUpperCase().replace(/\s/g, ' '));
  };

  const validatePhoneNumber = (phone) => {
    const phoneRegex = /^(\+91[-\s]?)?[6-9]\d{9}$/;
    return phoneRegex.test(phone.replace(/[\s-]/g, ''));
  };

  const validateForm = () => {
    const errors = {};

    if (!valetForm.vehicleNumber.trim()) {
      errors.vehicleNumber = "Vehicle number is required";
    } else if (!validateVehicleNumber(valetForm.vehicleNumber)) {
      errors.vehicleNumber = "Invalid vehicle number format (e.g., MH 01 AB 1234)";
    }

    if (!valetForm.vehicleModel.trim()) {
      errors.vehicleModel = "Vehicle model is required";
    } else if (valetForm.vehicleModel.trim().length < 2) {
      errors.vehicleModel = "Vehicle model must be at least 2 characters";
    }

    if (!valetForm.vehicleColor) {
      errors.vehicleColor = "Vehicle color is required";
    }

    if (!valetForm.driverName.trim()) {
      errors.driverName = "Driver/Owner name is required";
    } else if (valetForm.driverName.trim().length < 2) {
      errors.driverName = "Name must be at least 2 characters";
    } else if (!/^[a-zA-Z\s.]+$/.test(valetForm.driverName)) {
      errors.driverName = "Name can only contain letters, spaces, and dots";
    }

    if (!valetForm.contactNumber.trim()) {
      errors.contactNumber = "Primary contact number is required";
    } else if (!validatePhoneNumber(valetForm.contactNumber)) {
      errors.contactNumber = "Invalid phone number format";
    }

    if (valetForm.alternateNumber.trim() && !validatePhoneNumber(valetForm.alternateNumber)) {
      errors.alternateNumber = "Invalid alternate phone number format";
    }

    if (valetForm.dropoffTime && valetForm.pickupTime) {
      if (valetForm.dropoffTime >= valetForm.pickupTime) {
        errors.pickupTime = "Pickup time must be after drop-off time";
      }
    }

    return errors;
  };

  if (!booking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-indigo-50 to-purple-100">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center p-8 bg-white rounded-2xl shadow-xl"
        >
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">No booking data found</h2>
          <p className="text-gray-600 mb-4">Please start from the booking page</p>
          <button
            onClick={() => navigate("/booking")}
            className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition-colors"
          >
            Go to Booking
          </button>
        </motion.div>
      </div>
    );
  }

  const currentVehicleConfig = vehicleConfig[booking.vehicleType] || vehicleConfig.Car;

  
const calculatePricing = () => {
  const baseRate = booking.baseRate || booking.hourlyRate || 50;
  const duration = booking.duration || 2; // Use actual duration from booking
  const valetService = 100;
  
  const isRecurringBooking = 
    booking.recurring === true ||
    booking.recurringBooking === true ||
    booking.isRecurring === true ||
    false;
  
  console.log("🔍 Pricing sync check:", {
    bookingBaseRate: booking.baseRate,
    bookingDuration: booking.duration,
    bookingRecurring: booking.recurring,
    calculatedRate: baseRate,
    calculatedDuration: duration
  });
  
  const recurringDiscount = isRecurringBooking ? 0.1 : 0;
  
  const baseCost = duration * baseRate;
  const subtotal = baseCost + valetService;
  const discountAmount = subtotal * recurringDiscount;
  const totalCost = subtotal - discountAmount;
  
  return {
    baseRate,
    valetService,
    duration,
    baseCost,
    subtotal,
    recurringDiscount: recurringDiscount * 100,
    discountAmount: Math.round(discountAmount),
    totalCost: Math.round(totalCost),
    isRecurringBooking
  };
};


  const pricing = calculatePricing();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValetForm(prev => ({ ...prev, [name]: value }));
    
    if (validationErrors[name]) {
      setValidationErrors(prev => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = async (e) => {
  e.preventDefault();
  setError("");
  setSuccess("");
  
  const errors = validateForm();
  if (Object.keys(errors).length > 0) {
    setValidationErrors(errors);
    setError("Please fix the validation errors below");
    return;
  }
  
  setValidationErrors({});
  setIsLoading(true);

  try {
    console.log("🔍 Booking object:", booking);
    console.log("🔍 Booking ID:", booking._id || booking.id);
    console.log("🔍 Valet form data:", valetForm);
    console.log("🔍 Pricing data:", pricing);

    const bookingId = booking._id || booking.id;
    if (!bookingId) {
      setError("Booking ID is missing. Please go back and create a new booking.");
      setIsLoading(false);
      return;
    }

    const payload = {
      bookingId: bookingId,
      valetInfo: {
        ...valetForm,
        bookingDetails: {
          location: booking.location,
          vehicleType: booking.vehicleType,
          date: booking.date,
          timeFrom: booking.timeFrom,
          timeTo: booking.timeTo
        }
      },
      pricing: {
        baseRate: pricing.baseRate,
        valetService: pricing.valetService,
        discountAmount: pricing.discountAmount,
        totalCost: pricing.totalCost
      }
    };

    console.log("📝 Final payload being sent:", payload);
    
    const response = await axios.post("http://localhost:5000/api/bookings/updateValet", payload, {
      timeout: 10000, // 10 second timeout
      headers: {
        'Content-Type': 'application/json'
      }
    });

    console.log(" Response received:", response);
    // In ValetParking.jsx - Update the handleSubmit success block
if (response.data && response.data.success) {
  console.log(" Valet info updated successfully:", response.data);
  setSuccess(`${booking.vehicleType} valet service details saved successfully!`);
  
  // Navigate to payment with COMPLETE booking data
  setTimeout(() => {
    navigate("/payment", { 
      state: { 
        booking: {
          ...booking,  //  Pass original booking data
          ...response.data.booking,  //  Add updated booking from server
          totalCost: pricing.totalCost,
          pricing: pricing,
          //  CRITICAL: Include location information
          location: booking.location || booking.locationName,
          locationName: booking.location || booking.locationName,
          vehicleType: booking.vehicleType,
          date: booking.date,
          timeFrom: booking.timeFrom,
          timeTo: booking.timeTo,
          duration: pricing.duration,
          valet: true,
          valetInfo: valetForm
        },
        message: "Valet service has been added to your booking!",
        //  Pass pricing details separately too
        pricing: pricing
      } 
    });
  }, 2000);
}else {
      console.log(" Unexpected response format:", response.data);
      setError("Unexpected response from server. Please try again.");
    }

  } catch (err) {
    console.error(" Complete error details:", {
      message: err.message,
      response: err.response,
      request: err.request,
      config: err.config
    });

    //  DETAILED ERROR HANDLING
    if (err.response) {
      // Server responded with error status
      const status = err.response.status;
      const errorData = err.response.data;
      
      console.error(` Server error ${status}:`, errorData);
      
      if (status === 404) {
        setError("API endpoint not found. Please check if the backend server is running correctly.");
      } else if (status === 400) {
        setError(errorData.message || "Invalid request data. Please check your form inputs.");
      } else if (status === 500) {
        setError("Internal server error. Please try again later or contact support.");
      } else {
        setError(errorData.message || `Server error (${status}). Please try again.`);
      }
    } else if (err.request) {
      // Request made but no response received
      console.error(" No response received:", err.request);
      setError("Cannot connect to server. Please check if the backend is running on http://localhost:5000");
    } else {
      // Error in request setup
      console.error(" Request setup error:", err.message);
      setError(`Request error: ${err.message}`);
    }
  } finally {
    setIsLoading(false);
  }
};


  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-purple-100">
      
      {/* Professional Header */}
      <div className="bg-white/90 backdrop-blur-sm shadow-sm border-b border-indigo-200">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <div className="flex items-center gap-4">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate("/booking")}
              className="p-3 text-indigo-700 hover:bg-indigo-50 rounded-xl transition-all"
            >
              <ArrowLeft className="w-6 h-6" />
            </motion.button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                <div className="p-3 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl">
                  <ShieldCheck className="w-8 h-8 text-white" />
                </div>
                {booking.vehicleType} Valet Parking Service
              </h1>
              <p className="text-gray-600 mt-1">We'll take care of parking your {booking.vehicleType.toLowerCase()} safely</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* **UPDATED BOOKING SUMMARY CARD WITH CORRECT PRICING** */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-2xl shadow-xl p-8"
          >
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
              <CheckCircle className="w-6 h-6 text-emerald-500" />
              Booking Confirmed
            </h2>
            
<div className="space-y-6">
  <div className="flex items-start gap-4">
    <MapPin className="w-6 h-6 text-indigo-600 mt-1 flex-shrink-0" />
    <div>
      <p className="font-semibold text-gray-900 text-lg">
        {booking.location || booking.locationName || 'Location not available'}
      </p>
      <p className="text-gray-600">Parking Location</p>
    </div>
  </div>
  
  <div className="flex items-center gap-4">
    <Calendar className="w-6 h-6 text-indigo-600" />
    <div>
      <p className="font-semibold text-gray-900">{booking.date || 'Date not available'}</p>
      <p className="text-gray-600">{booking.timeFrom || 'Time'} - {booking.timeTo || 'Time'}</p>
    </div>
  </div>
  
  <div className="flex items-center gap-4">
    <div className="text-indigo-600">
      {vehicleIcons[booking.vehicleType] || <Car className="w-6 h-6" />}
    </div>
    <div>
      <p className="font-semibold text-gray-900">{booking.vehicleType || 'Vehicle'}</p>
      <p className="text-gray-600">Vehicle Type</p>
    </div>
  </div>


              {/* **FIXED DETAILED COST BREAKDOWN** */}
       <div className="space-y-3">
  <div className="flex justify-between items-center">
    <span className="text-gray-700">Base Rate ({pricing.duration}h)</span>
    <span className="text-gray-900">₹{pricing.baseCost}</span>
  </div>
  
  <div className="flex justify-between items-center">
    <span className="text-gray-700">Valet Service</span>
    <span className="text-gray-900">₹{pricing.valetService}</span>
  </div>
  
  <div className="flex justify-between items-center text-gray-600">
    <span>Subtotal</span>
    <span>₹{pricing.subtotal}</span>
  </div>
  
  {pricing.recurringDiscount > 0 && (
    <div className="flex justify-between items-center text-emerald-600">
      <span className="flex items-center gap-2">
        <span>Recurring Discount</span>
        <span className="text-xs bg-emerald-100 px-2 py-1 rounded">-{pricing.recurringDiscount}%</span>
      </span>
      <span>-₹{pricing.discountAmount}</span>
    </div>
  )}
  
  <div className="border-t border-emerald-200 pt-3">
    <div className="flex justify-between items-center">
      <span className="font-semibold text-emerald-800">Total Cost</span>
      <span className="text-2xl font-bold text-emerald-600">₹{pricing.totalCost}</span>
    </div>
  </div>
</div>
 
                  
         
            </div>
          </motion.div>

          {/* **UPDATED VALET DETAILS FORM WITH VALIDATION** */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-2xl shadow-xl p-8"
          >
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
              <FileText className="w-6 h-6 text-indigo-600" />
              {booking.vehicleType} & Contact Details
            </h2>

            {/* Success Message */}
            <AnimatePresence>
              {success && (
                <motion.div
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="mb-6 p-4 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-lg flex items-center gap-3"
                >
                  <CheckCircle className="w-5 h-5" />
                  <span>{success}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Error Message */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg flex items-center gap-3"
                >
                  <AlertCircle className="w-5 h-5" />
                  <span>{error}</span>
                </motion.div>
              )}
            </AnimatePresence>

            <form onSubmit={handleSubmit} className="space-y-6">
              
              {/* Vehicle Details Section */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-800 border-b border-gray-200 pb-2">
                  {booking.vehicleType} Information
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      {currentVehicleConfig.numberLabel} *
                    </label>
                    <input
                      type="text"
                      name="vehicleNumber"
                      value={valetForm.vehicleNumber}
                      onChange={handleChange}
                      placeholder={currentVehicleConfig.numberPlaceholder}
                      required
                      className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                        validationErrors.vehicleNumber ? 'border-red-500 bg-red-50' : 'border-gray-300'
                      }`}
                    />
                    {validationErrors.vehicleNumber && (
                      <p className="text-red-500 text-sm mt-1">{validationErrors.vehicleNumber}</p>
                    )}
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      {currentVehicleConfig.modelLabel} *
                    </label>
                    <input
                      type="text"
                      name="vehicleModel"
                      value={valetForm.vehicleModel}
                      onChange={handleChange}
                      placeholder={currentVehicleConfig.modelPlaceholder}
                      required
                      className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                        validationErrors.vehicleModel ? 'border-red-500 bg-red-50' : 'border-gray-300'
                      }`}
                    />
                    {validationErrors.vehicleModel && (
                      <p className="text-red-500 text-sm mt-1">{validationErrors.vehicleModel}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    {currentVehicleConfig.colorLabel} *
                  </label>
                  <select
                    name="vehicleColor"
                    value={valetForm.vehicleColor}
                    onChange={handleChange}
                    required
                    className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                      validationErrors.vehicleColor ? 'border-red-500 bg-red-50' : 'border-gray-300'
                    }`}
                  >
                    <option value="">Select Color</option>
                    {vehicleColors.map(color => (
                      <option key={color} value={color}>{color}</option>
                    ))}
                  </select>
                  {validationErrors.vehicleColor && (
                    <p className="text-red-500 text-sm mt-1">{validationErrors.vehicleColor}</p>
                  )}
                </div>
              </div>

              {/* Contact Details Section */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-800 border-b border-gray-200 pb-2">
                  Contact Information
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Driver/Owner Name *
                    </label>
                    <input
                      type="text"
                      name="driverName"
                      value={valetForm.driverName}
                      onChange={handleChange}
                      placeholder="Enter your name"
                      required
                      className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                        validationErrors.driverName ? 'border-red-500 bg-red-50' : 'border-gray-300'
                      }`}
                    />
                    {validationErrors.driverName && (
                      <p className="text-red-500 text-sm mt-1">{validationErrors.driverName}</p>
                    )}
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Primary Contact *
                    </label>
                    <input
                      type="tel"
                      name="contactNumber"
                      value={valetForm.contactNumber}
                      onChange={handleChange}
                      placeholder="+91 98765 43210"
                      required
                      className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                        validationErrors.contactNumber ? 'border-red-500 bg-red-50' : 'border-gray-300'
                      }`}
                    />
                    {validationErrors.contactNumber && (
                      <p className="text-red-500 text-sm mt-1">{validationErrors.contactNumber}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Alternate Contact (Optional)
                  </label>
                  <input
                    type="tel"
                    name="alternateNumber"
                    value={valetForm.alternateNumber}
                    onChange={handleChange}
                    placeholder="+91 98765 43211"
                    className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                      validationErrors.alternateNumber ? 'border-red-500 bg-red-50' : 'border-gray-300'
                    }`}
                  />
                  {validationErrors.alternateNumber && (
                    <p className="text-red-500 text-sm mt-1">{validationErrors.alternateNumber}</p>
                  )}
                </div>
              </div>

              {/* Timing Section */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-800 border-b border-gray-200 pb-2">
                  Service Timing
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Drop-off Time
                    </label>
                    <input
                      type="time"
                      name="dropoffTime"
                      value={valetForm.dropoffTime}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Pickup Time
                    </label>
                    <input
                      type="time"
                      name="pickupTime"
                      value={valetForm.pickupTime}
                      onChange={handleChange}
                      className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                        validationErrors.pickupTime ? 'border-red-500 bg-red-50' : 'border-gray-300'
                      }`}
                    />
                    {validationErrors.pickupTime && (
                      <p className="text-red-500 text-sm mt-1">{validationErrors.pickupTime}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Special Instructions */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Special Instructions (Optional)
                </label>
                <textarea
                  name="specialInstructions"
                  value={valetForm.specialInstructions}
                  onChange={handleChange}
                  placeholder={`Any special instructions for handling your ${booking.vehicleType.toLowerCase()}, parking preferences, or important notes...`}
                  rows={4}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
                />
              </div>

              {/* Submit Button */}
              <motion.button
                type="submit"
                disabled={isLoading}
                whileHover={{ scale: isLoading ? 1 : 1.02 }}
                whileTap={{ scale: isLoading ? 1 : 0.98 }}
                className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-4 rounded-xl hover:from-indigo-700 hover:to-purple-700 transition duration-300 flex items-center justify-center gap-3 text-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
              >
                {isLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-6 w-6 border-2 border-white border-t-transparent"></div>
                    Saving Details...
                  </>
                ) : (
                  <>
                    <CreditCard className="w-6 h-6" />
                    Save Details & Continue to Payment
                  </>
                )}
              </motion.button>
            </form>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default ValetParking;
