import React, { useState } from "react"; //  Added useState import
import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import ContactSupport from './ContactSupport';

const Bill = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  
  //  Now useState is properly imported
  const [showSupport, setShowSupport] = useState(false);

  console.log("📄 Complete state received in Bill:", state);
  console.log("🆔 PaymentId in state:", state?.paymentId);
  console.log("💳 PaymentMethod in state:", state?.paymentMethod);

  if (!state) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 to-blue-100">
        <p className="text-center text-red-600 font-semibold bg-white p-8 rounded-xl shadow-lg">
          No billing information found.
        </p>
      </div>
    );
  }

  //  ENHANCED: Better data extraction
  const booking = state.booking || {};
  const pricing = state.pricing || {};
  
  // Extract data from multiple possible locations
  const vehicleType = booking.vehicleType || state.vehicleType || 'N/A';
  const bookingDate = booking.date || state.date || 'N/A';
  const startTime = booking.timeFrom || state.startTime || state.timeFrom || 'N/A';
  const endTime = booking.timeTo || state.endTime || state.timeTo || 'N/A';
  const location = booking.location || booking.locationName || state.location || state.locationName || 'N/A';
  const duration = booking.duration || state.duration || pricing.duration || 1;
  
  //  IMPROVED: Better cost breakdown calculation with discount
  const hourlyRate = booking.baseRate || booking.hourlyRate || state.hourlyRate || pricing.baseRate || 18;
  const baseCost = pricing.baseCost || (hourlyRate * duration);
  const valetFee = (booking.valet || state.valet) ? 100 : 0;
  const isRecurring = booking.recurring || state.recurring || pricing.recurring || false;
  const discountAmount = pricing.discountAmount || (isRecurring ? Math.round((baseCost + valetFee) * 0.1) : 0);
  const totalAmount = state.amount || booking.totalCost || state.totalCost || (baseCost + valetFee - discountAmount);
  
  //  FIXED: Payment information from actual response
  const paymentId = state.paymentId || 'N/A';
  const paymentDate = state.paymentDate || new Date().toLocaleString();
  const paymentMethod = state.paymentMethod || 'N/A';

  //  Create payment object for navigation
  const payment = {
    paymentId,
    paymentMethod,
    paymentDate
  };

  console.log("💳 Bill data debug:", {
    paymentId,
    paymentMethod,
    paymentDate,
    isRecurring,
    discountAmount,
    pricing,
    state
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-blue-100 flex items-center justify-center px-6 py-12">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="bg-white shadow-2xl rounded-2xl p-10 max-w-lg w-full text-center"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
          className="w-24 h-24 rounded-full bg-green-100 mx-auto flex items-center justify-center mb-6"
        >
          <svg
            className="w-14 h-14 text-green-600"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </motion.div>

        <h2 className="text-3xl font-bold text-indigo-800 mb-6">Payment Successful!</h2>

        <div className="space-y-3 text-gray-700 text-left text-sm mb-8">
          <p>
            <strong>Payment ID:</strong> {paymentId}
          </p>
          <p>
            <strong>Payment Date:</strong> {paymentDate}
          </p>
          <p>
            <strong>Payment Method:</strong> {paymentMethod}
          </p>
          
          <hr className="border-gray-300 my-4" />
          
          <p>
            <strong>Location:</strong> {location}
          </p>
          <p>
            <strong>Vehicle Type:</strong> {vehicleType}
          </p>
          <p>
            <strong>Booking Date:</strong> {bookingDate}
          </p>
          <p>
            <strong>Time:</strong> {startTime} - {endTime}
          </p>
          <p>
            <strong>Duration:</strong> {duration} hours
          </p>
          
          <hr className="border-gray-300 my-4" />
          
          {/*  ENHANCED: Cost Breakdown with discount display */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="font-semibold text-gray-800 mb-3">Cost Breakdown</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Parking ({duration}h × ₹{hourlyRate}/h):</span>
                <span>₹{baseCost.toFixed(2)}</span>
              </div>
              {valetFee > 0 && (
                <div className="flex justify-between">
                  <span>Valet Service:</span>
                  <span>₹{valetFee.toFixed(2)}</span>
                </div>
              )}
              
              {/*  Show subtotal before discount */}
              <div className="flex justify-between text-gray-600">
                <span>Subtotal:</span>
                <span>₹{(baseCost + valetFee).toFixed(2)}</span>
              </div>
              
              {/*  FIXED: Show recurring discount if applicable */}
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-600">
                  <span className="flex items-center gap-2">
                    <span>Recurring Discount</span>
                    <span className="text-xs bg-emerald-100 px-2 py-1 rounded">-10%</span>
                  </span>
                  <span>-₹{discountAmount.toFixed(2)}</span>
                </div>
              )}
              
              <hr className="border-gray-300 my-2" />
              <div className="flex justify-between font-bold text-green-600">
                <span>Total Amount:</span>
                <span>₹{totalAmount.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4 mt-6">
          <button
            onClick={() => navigate('/parking-pass', { state: { booking, payment } })}
            className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white py-4 rounded-xl font-semibold transition flex items-center justify-center gap-3"
          >
            🎫 View Parking Pass
          </button>

          <div className="grid grid-cols-3 gap-3">
            <button onClick={() => navigate('/my-bookings')} className="bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-xl font-semibold transition">
              My Bookings
            </button>
            <button onClick={() => navigate('/')} className="bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl font-semibold transition">
              Home
            </button>
            <button onClick={() => setShowSupport(true)} className="bg-green-600 hover:bg-green-700 text-white py-3 rounded-xl font-semibold transition">
              Support
            </button>
          </div>
        </div>

        {/* Add the support modal */}
        <ContactSupport isOpen={showSupport} onClose={() => setShowSupport(false)} />

      </motion.div>
    </div>
  );
};

export default Bill;
