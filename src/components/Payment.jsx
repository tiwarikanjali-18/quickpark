import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  CreditCard, Smartphone, Building2, 
  Lock, AlertCircle, CheckCircle, ArrowLeft 
} from "lucide-react";
import axios from "axios";

const Payment = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const [isPaying, setIsPaying] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("Card");
  const [error, setError] = useState("");
  const [validationErrors, setValidationErrors] = useState({});

  // Payment form states
  const [cardDetails, setCardDetails] = useState({
    cardNumber: "",
    expiryDate: "",
    cvv: "",
    cardHolder: ""
  });
  const [upiId, setUpiId] = useState("");
  const [selectedBank, setSelectedBank] = useState("");

  if (!state || !state.booking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-indigo-50 to-blue-50">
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

  const booking = state.booking || {};
  
  //  RECOMMENDED: Use pricing object from ValetParking for consistency
  const pricing = state.pricing || {};
  const vehicleType = booking.vehicleType || state.vehicleType || 'Unknown';
  const locationName = booking.location || booking.locationName || state.location || 'Unknown';
  const bookingDate = booking.date || state.date || 'Unknown';
  const startTime = booking.timeFrom || state.timeFrom || 'Unknown';
  const endTime = booking.timeTo || state.timeTo || 'Unknown';
//  FIXED: Calculate discount properly
const duration = pricing.duration || booking.duration || state.duration || 1;
const baseRate = pricing.baseRate || booking.baseRate || booking.hourlyRate || 18;
const baseCost = pricing.baseCost || (duration * baseRate);
const valetService = (booking.valet || state.valet) ? 100 : 0;
const subtotal = baseCost + valetService;

//  CRITICAL FIX: Calculate discount based on recurring flag
const isRecurring = booking.recurring || state.recurring || false;
const discountAmount = isRecurring ? Math.round(subtotal * 0.1) : 0;
const totalAmount = subtotal - discountAmount;

console.log("💰 Cost calculation debug:", {
  isRecurring,
  subtotal,
  discountAmount,
  totalAmount
});

  // Enhanced validation functions
  const validateCard = () => {
    const errors = {};
    const cardNum = cardDetails.cardNumber.replace(/\s/g, '');
    
    if (!cardNum || cardNum.length < 13 || cardNum.length > 19) {
      errors.cardNumber = "Please enter a valid card number (13-19 digits)";
    }
    
    if (!cardDetails.expiryDate || !/^(0[1-9]|1[0-2])\/\d{2}$/.test(cardDetails.expiryDate)) {
      errors.expiryDate = "Please enter valid expiry date (MM/YY)";
    }
    
    if (!cardDetails.cvv || (cardDetails.cvv.length < 3 || cardDetails.cvv.length > 4)) {
      errors.cvv = "Please enter valid CVV (3-4 digits)";
    }
    
    if (!cardDetails.cardHolder.trim() || cardDetails.cardHolder.trim().length < 2) {
      errors.cardHolder = "Please enter cardholder name";
    }
    
    return errors;
  };

  const validateUPI = () => {
    const errors = {};
    if (!upiId || !/^[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z]{2,64}$/.test(upiId)) {
      errors.upiId = "Please enter valid UPI ID (e.g., name@paytm, name@gpay)";
    }
    return errors;
  };

  const validateNetBanking = () => {
    const errors = {};
    if (!selectedBank) {
      errors.selectedBank = "Please select your bank";
    }
    return errors;
  };

  // Enhanced payment handling
  const handlePayment = async () => {
    setError("");
    setValidationErrors({});

    // Validate based on payment method
    let errors = {};
    if (paymentMethod === 'Card') {
      errors = validateCard();
    } else if (paymentMethod === 'UPI') {
      errors = validateUPI();
    } else if (paymentMethod === 'NetBanking') {
      errors = validateNetBanking();
    }

    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      return;
    }

    setIsPaying(true);

    try {
      // Prepare payment data
      const paymentData = {
        bookingId: booking._id || booking.id,
        paymentMethod,
        amount: booking.totalCost, // not totalAmount!
        currency: "INR",
        customerDetails: {
          name: cardDetails.cardHolder || booking.valetInfo?.driverName || 'Guest',
          vehicleType,
          location: locationName,
          date: bookingDate,
          duration: `${startTime} - ${endTime}`,
          pricing: {
    baseCost,
    valetService,
    discountAmount,
    subtotal,
    totalAmount
  }
        },
        paymentDetails: {
          ...(paymentMethod === 'Card' && { 
            last4Digits: cardDetails.cardNumber.slice(-4),
            cardHolder: cardDetails.cardHolder 
          }),
          ...(paymentMethod === 'UPI' && { upiId }),
          ...(paymentMethod === 'NetBanking' && { bankName: selectedBank })
        }
      };

      const response = await axios.post("http://localhost:5000/api/payment/process", paymentData, {
        timeout: 30000,
        headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
      });
      
if (response.data.success) {
  console.log(" Complete payment response:", response.data);
  console.log("🆔 PaymentId from response:", response.data.paymentId);
  console.log("💳 PaymentMethod from response:", response.data.paymentMethod);
  
  // Also log what you're passing to navigate
  const stateToPass = {
    paymentId: response.data.paymentId,
    paymentMethod: response.data.paymentMethod,
    // ... other data
  };
  console.log("📦 State being passed to Bill:", stateToPass);
}
if (response.data.success) {
  console.log(" Payment response received:", response.data); // Add this debug line
  navigate('/bill', {
  state: {
    booking: {
      ...booking,
      vehicleType,
      location: locationName,
      locationName,
      date: bookingDate,
      timeFrom: startTime,
      timeTo: endTime,
      duration,
      totalCost: totalAmount,
      recurring: booking.recurring || state.recurring,
      valet: booking.valet || state.valet
    },
    //  CRITICAL FIX: Use top-level response data
    paymentId: response.data.paymentId,
    paymentDate: new Date().toLocaleString(),
    paymentMethod: response.data.paymentMethod, //  FIXED: Use top-level paymentMethod
    amount: totalAmount,
    transactionId: response.data.transactionId,
    
    // Pass pricing breakdown for discount display
    pricing: {
      duration,
      baseRate,
      baseCost,
      valetService,
      subtotal,
      discountAmount,
      totalCost: totalAmount,
      recurring: booking.recurring || state.recurring
    },
    
    // Individual fields for easy access
    vehicleType,
    date: bookingDate,
    startTime,
    endTime,
    location: locationName,
    duration,
    hourlyRate: baseRate,
    baseCost,
    valetFee: valetService,
    totalCost: totalAmount
  }
});
}
  

    else {
        setError(response.data.message || "Payment failed. Please try again.");
      }
    } catch (err) {
      console.error("Payment error:", err);
      
      if (err.code === 'ECONNABORTED') {
        setError("Payment timeout. Please check your connection and try again.");
      } else if (err.response?.status === 400) {
        setError("Invalid payment details. Please check and try again.");
      } else if (err.response?.status === 500) {
        setError("Payment service temporarily unavailable. Please try again.");
      } else {
        setError(err.response?.data?.message || "Payment failed. Please try again.");
      }
    } finally {
      setIsPaying(false);
    }
  };

  // Card number formatting
  const formatCardNumber = (value) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = matches && matches[0] || '';
    const parts = [];
    
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    
    if (parts.length) {
      return parts.join(' ');
    } else {
      return v;
    }
  };

  const paymentIcons = {
    Card: <CreditCard className="w-6 h-6" />,
    UPI: <Smartphone className="w-6 h-6" />,
    NetBanking: <Building2 className="w-6 h-6" />
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-blue-50 py-8 px-4">
      
      {/* Header */}
      <div className="max-w-md mx-auto mb-6">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700 mb-4"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back</span>
        </motion.button>
      </div>

      <div className="max-w-md mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl shadow-2xl overflow-hidden"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-indigo-600 to-blue-600 p-6 text-center">
            <Lock className="w-12 h-12 text-white mx-auto mb-3" />
            <h2 className="text-2xl font-bold text-white">Complete Your Payment</h2>
            <p className="text-indigo-100 mt-1">Secure & encrypted payment</p>
          </div>

          <div className="p-6">
            {/* Booking Summary */}
            <div className="mb-6 p-4 bg-gradient-to-r from-emerald-50 to-blue-50 rounded-2xl border border-emerald-200">
              <h3 className="font-semibold text-gray-900 mb-3">Booking Summary</h3>
              <div className="space-y-2 text-sm text-gray-600">
                <div className="flex justify-between">
                  <span>Vehicle:</span>
                  <span className="font-medium">{vehicleType}</span>
                </div>
                <div className="flex justify-between">
                  <span>Location:</span>
                  <span className="font-medium">{locationName}</span>
                </div>
                <div className="flex justify-between">
                  <span>Date & Time:</span>
                  <span className="font-medium">{bookingDate}</span>
                </div>
                <div className="flex justify-between">
                  <span>Duration:</span>
                  <span className="font-medium">{startTime} - {endTime} ({duration}h)</span>
                </div>
              </div>
            </div>
{/*  FIXED: Cost Breakdown with proper discount calculation */}
<div className="mb-6 p-4 bg-gray-50 rounded-2xl">
  <h3 className="font-semibold text-gray-900 mb-3">Cost Breakdown</h3>
  <div className="space-y-2 text-sm">
    <div className="flex justify-between">
      <span>Parking ({duration}h × ₹{baseRate}/h):</span>
      <span>₹{baseCost.toFixed(2)}</span>
    </div>
    {valetService > 0 && (
      <div className="flex justify-between">
        <span>Valet Service:</span>
        <span>₹{valetService.toFixed(2)}</span>
      </div>
    )}
    
    {/* Show subtotal before discount */}
    <div className="flex justify-between text-gray-600">
      <span>Subtotal:</span>
      <span>₹{subtotal.toFixed(2)}</span>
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
    <div className="flex justify-between text-lg font-bold text-emerald-600">
      <span>Total Amount:</span>
      <span>₹{totalAmount.toFixed(2)}</span>
    </div>
  </div>
</div>



       

            {/* Error Display */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg flex items-center gap-3"
                >
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <span className="text-sm">{error}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Payment Methods */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-3">Select Payment Method</label>
              <div className="grid grid-cols-3 gap-3">
                {['Card', 'UPI', 'NetBanking'].map(method => (
                  <motion.label
                    key={method}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className={`flex flex-col items-center p-3 border-2 rounded-xl cursor-pointer transition-all ${
                      paymentMethod === method
                        ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                        : 'border-gray-200 hover:border-indigo-300'
                    }`}
                  >
                    <input
                      type="radio"
                      value={method}
                      checked={paymentMethod === method}
                      onChange={e => setPaymentMethod(e.target.value)}
                      className="sr-only"
                    />
                    <div className={paymentMethod === method ? 'text-indigo-600' : 'text-gray-500'}>
                      {paymentIcons[method]}
                    </div>
                    <span className="text-xs font-medium mt-1">{method}</span>
                  </motion.label>
                ))}
              </div>
            </div>

            {/* Payment Forms */}
            <AnimatePresence mode="wait">
              {paymentMethod === 'Card' && (
                <motion.div
                  key="card"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-4 mb-6"
                >
                  <div>
                    <input
                      type="text"
                      placeholder="Cardholder Name"
                      value={cardDetails.cardHolder}
                      onChange={e => setCardDetails(prev => ({ ...prev, cardHolder: e.target.value }))}
                      className={`w-full p-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                        validationErrors.cardHolder ? 'border-red-300' : 'border-gray-300'
                      }`}
                    />
                    {validationErrors.cardHolder && (
                      <p className="text-red-500 text-xs mt-1">{validationErrors.cardHolder}</p>
                    )}
                  </div>
                  
                  <div>
                    <input
                      type="text"
                      placeholder="Card Number"
                      value={cardDetails.cardNumber}
                      onChange={e => setCardDetails(prev => ({ ...prev, cardNumber: formatCardNumber(e.target.value) }))}
                      maxLength={19}
                      className={`w-full p-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                        validationErrors.cardNumber ? 'border-red-300' : 'border-gray-300'
                      }`}
                    />
                    {validationErrors.cardNumber && (
                      <p className="text-red-500 text-xs mt-1">{validationErrors.cardNumber}</p>
                    )}
                  </div>
                  
                  <div className="flex gap-4">
                    <div className="flex-1">
                      <input
                        type="text"
                        placeholder="MM/YY"
                        value={cardDetails.expiryDate}
                        onChange={e => {
                          let value = e.target.value.replace(/\D/g, '');
                          if (value.length >= 2) {
                            value = value.substring(0, 2) + '/' + value.substring(2, 4);
                          }
                          setCardDetails(prev => ({ ...prev, expiryDate: value }));
                        }}
                        maxLength={5}
                        className={`w-full p-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                          validationErrors.expiryDate ? 'border-red-300' : 'border-gray-300'
                        }`}
                      />
                      {validationErrors.expiryDate && (
                        <p className="text-red-500 text-xs mt-1">{validationErrors.expiryDate}</p>
                      )}
                    </div>
                    
                    <div className="w-24">
                      <input
                        type="text"
                        placeholder="CVV"
                        value={cardDetails.cvv}
                        onChange={e => setCardDetails(prev => ({ ...prev, cvv: e.target.value.replace(/\D/g, '') }))}
                        maxLength={4}
                        className={`w-full p-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                          validationErrors.cvv ? 'border-red-300' : 'border-gray-300'
                        }`}
                      />
                      {validationErrors.cvv && (
                        <p className="text-red-500 text-xs mt-1">{validationErrors.cvv}</p>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}

              {paymentMethod === 'UPI' && (
                <motion.div
                  key="upi"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="mb-6"
                >
                  <input
                    type="text"
                    placeholder="Enter UPI ID (e.g. name@paytm)"
                    value={upiId}
                    onChange={e => setUpiId(e.target.value.toLowerCase())}
                    className={`w-full p-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                      validationErrors.upiId ? 'border-red-300' : 'border-gray-300'
                    }`}
                  />
                  {validationErrors.upiId && (
                    <p className="text-red-500 text-xs mt-1">{validationErrors.upiId}</p>
                  )}
                </motion.div>
              )}

              {paymentMethod === 'NetBanking' && (
                <motion.div
                  key="netbanking"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="mb-6"
                >
                  <select
                    value={selectedBank}
                    onChange={e => setSelectedBank(e.target.value)}
                    className={`w-full p-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                      validationErrors.selectedBank ? 'border-red-300' : 'border-gray-300'
                    }`}
                  >
                    <option value="">Select Your Bank</option>
                    <option value="SBI">State Bank of India</option>
                    <option value="HDFC">HDFC Bank</option>
                    <option value="ICICI">ICICI Bank</option>
                    <option value="AXIS">Axis Bank</option>
                    <option value="PNB">Punjab National Bank</option>
                    <option value="BOI">Bank of India</option>
                  </select>
                  {validationErrors.selectedBank && (
                    <p className="text-red-500 text-xs mt-1">{validationErrors.selectedBank}</p>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Pay Button */}
            <motion.button
              onClick={handlePayment}
              disabled={isPaying}
              whileHover={{ scale: isPaying ? 1 : 1.02 }}
              whileTap={{ scale: isPaying ? 1 : 0.98 }}
              className={`w-full p-4 rounded-xl text-white text-lg font-semibold transition-all duration-300 flex items-center justify-center gap-3 ${
                isPaying 
                  ? 'bg-indigo-400 cursor-not-allowed' 
                  : 'bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 shadow-lg hover:shadow-xl'
              }`}
            >
              {isPaying ? (
                <>
                  <div className="animate-spin rounded-full h-6 w-6 border-2 border-white border-t-transparent"></div>
                  Processing Payment...
                </>
              ) : (
                <>
                  <CheckCircle className="w-6 h-6" />
                  Pay ₹{totalAmount.toFixed(2)}
                </>
              )}
            </motion.button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Payment;
