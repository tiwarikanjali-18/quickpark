const express = require("express");
const router = express.Router();
const Payment = require("../models/payment");
const Booking = require("../models/booking");
const mongoose = require('mongoose');

// Process payment endpoint
//  IMPROVED: More flexible amount validation
router.post('/process', async (req, res) => {
  let session;
  
  try {
    // Check if MongoDB supports transactions (replica set)
    const isReplicaSet = await checkReplicaSetStatus();
    
    if (isReplicaSet) {
      session = await mongoose.startSession();
      session.startTransaction();
    }
    
    console.log('💳 Payment processing request received');
    console.log('📝 Request body:', JSON.stringify(req.body, null, 2));

    const { bookingId, paymentMethod, amount, currency = 'INR', paymentDetails } = req.body;
    
    console.log('🔍 Extracted fields:', {
      bookingId,
      paymentMethod,
      amount,
      currency,
      paymentDetails
    });

    //  Enhanced validation with detailed logging
    if (!bookingId) {
      console.log(' Missing bookingId');
      if (session) await session.abortTransaction();
      return res.status(400).json({
        success: false,
        message: 'Missing bookingId'
      });
    }

    if (!paymentMethod) {
      console.log(' Missing paymentMethod');
      if (session) await session.abortTransaction();
      return res.status(400).json({
        success: false,
        message: 'Missing paymentMethod'
      });
    }

    if (!amount) {
      console.log(' Missing amount');
      if (session) await session.abortTransaction();
      return res.status(400).json({
        success: false,
        message: 'Missing amount'
      });
    }

    console.log(' All required fields present');

    //  Enhanced booking validation
    console.log('🔍 Looking for booking with ID:', bookingId);
    
    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
      console.log(' Invalid bookingId format:', bookingId);
      if (session) await session.abortTransaction();
      return res.status(400).json({
        success: false,
        message: 'Invalid booking ID format'
      });
    }

    // Find booking with or without session
    const booking = session 
      ? await Booking.findById(bookingId).session(session)
      : await Booking.findById(bookingId);
      
    console.log('📋 Booking found:', booking ? 'YES' : 'NO');
    
    if (!booking) {
      console.log(' Booking not found in database');
      if (session) await session.abortTransaction();
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    console.log(' Booking exists:', {
      id: booking._id,
      status: booking.status,
      totalCost: booking.totalCost,
      duration: booking.durationHours,
      valet: booking.valet,
      recurring: booking.recurring
    });

    //  CRITICAL FIX: Recalculate amount based on booking data
    const duration = booking.durationHours || 3;
    const hourlyRate = booking.hourlyRate || 35;
    const baseCost = duration * hourlyRate;
    const valetFee = booking.valet ? (booking.valetFee || 100) : 0;
    const subtotal = baseCost + valetFee;
    
    // Apply recurring discount if applicable
    const isRecurring = booking.recurring || false;
    const discountAmount = isRecurring ? Math.round(subtotal * 0.1) : 0;
    const correctTotalAmount = subtotal - discountAmount;

    console.log('💰 Cost calculation:', {
      duration,
      hourlyRate,
      baseCost,
      valetFee,
      subtotal,
      isRecurring,
      discountAmount,
      correctTotalAmount
    });

    const receivedAmount = Math.round(amount);
    
    //  IMPROVED: Validate against recalculated amount OR existing booking total
    const expectedAmount = Math.min(correctTotalAmount, booking.totalCost);
    
    
// Accept payment if amount matches either recalculated or stored total
if (receivedAmount !== correctTotalAmount && receivedAmount !== booking.totalCost) {
  console.log(` Amount mismatch: Payment ₹${receivedAmount} ≠ Calculated ₹${correctTotalAmount} or Booking ₹${booking.totalCost}`);
  if (session) await session.abortTransaction();
  return res.status(400).json({
    success: false,
    message: `Payment amount (₹${receivedAmount}) doesn't match calculated (₹${correctTotalAmount}) or booking total (₹${booking.totalCost})`,
    breakdown: {
      baseCost,
      valetFee,
      subtotal,
      discountAmount,
      correctTotalAmount,
      bookingTotal: booking.totalCost
    }
  });
}

    
    console.log('💰 Payment processing:', {
      bookingId,
      receivedAmount,
      paymentMethod,
      expectedAmount
    });

    // Check for existing payment
    const existingPaymentQuery = { 
      bookingId, 
      status: { $in: ['completed', 'pending'] } 
    };
    
    const existingPayment = session 
      ? await Payment.findOne(existingPaymentQuery).session(session)
      : await Payment.findOne(existingPaymentQuery);
    
    if (existingPayment) {
      console.log(' Payment already exists for booking:', bookingId);
      if (session) await session.abortTransaction();
      return res.status(400).json({
        success: false,
        message: 'Payment already processed for this booking'
      });
    }

    console.log(' No existing payment found, proceeding...');

    // Create payment
    const paymentId = 'PAY_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);

    const payment = new Payment({
      bookingId: booking._id,
      userId: booking.userId,
      paymentId,
      amount: receivedAmount,
      currency,
      paymentMethod,
      paymentDetails: {
        ...paymentDetails,
        ...(paymentMethod === 'Card' && paymentDetails?.last4Digits && {
          last4Digits: paymentDetails.last4Digits,
          cardHolder: paymentDetails.cardHolder
        }),
        ...(paymentMethod === 'UPI' && paymentDetails?.upiId && {
          upiId: paymentDetails.upiId
        }),
        ...(paymentMethod === 'NetBanking' && paymentDetails?.bankName && {
          bankName: paymentDetails.bankName
        })
      },
      status: 'completed',
      transactionId: 'TXN_' + Date.now(),
      paymentDate: new Date()
    });

    console.log('💾 Saving payment to database...');
    
    // Save with or without session
    if (session) {
      await payment.save({ session });
    } else {
      await payment.save();
    }
    
    console.log(' Payment saved successfully:', payment.paymentId);

    //  UPDATE BOOKING: Recalculate and save correct pricing
    booking.status = 'confirmed';
    booking.paymentId = payment.paymentId;
    booking.paymentStatus = 'paid';
    
    //  CRITICAL FIX: Update booking with recalculated pricing
    booking.baseCost = baseCost;
    booking.valetFee = valetFee;
    booking.recurringDiscount = discountAmount;
    booking.totalCost = receivedAmount; // Use the paid amount
    
    booking.markModified('status');
    booking.markModified('paymentId');
    booking.markModified('paymentStatus');
    booking.markModified('baseCost');
    booking.markModified('valetFee');
    booking.markModified('recurringDiscount');
    booking.markModified('totalCost');
    
    console.log('💾 Updating booking with corrected pricing...');
    
    if (session) {
      await booking.save({ session });
    } else {
      await booking.save();
    }
    
    console.log(' Booking updated successfully');

    //  COMMIT TRANSACTION
    if (session) {
      await session.commitTransaction();
    }

    // Return success response
    console.log('📤 Sending success response');
    res.json({
      success: true,
      message: 'Payment processed successfully',
      paymentId: payment.paymentId,
      paymentMethod: payment.paymentMethod,
      transactionId: payment.transactionId,
      payment: {
        _id: payment._id,
        paymentId: payment.paymentId,
        amount: payment.amount,
        paymentMethod: payment.paymentMethod,
        status: payment.status,
        paymentDate: payment.paymentDate,
        transactionId: payment.transactionId
      },
      booking: {
        _id: booking._id,
        status: booking.status,
        totalCost: booking.totalCost,
        baseCost: booking.baseCost,
        valetFee: booking.valetFee,
        recurringDiscount: booking.recurringDiscount
      }
    });

  } catch (error) {
    //  ABORT TRANSACTION ON ERROR
    if (session) {
      await session.abortTransaction();
    }
    
    console.error(' DETAILED Payment processing error:', {
      message: error.message,
      name: error.name,
      stack: error.stack,
      requestBody: req.body
    });

    //  BETTER ERROR RESPONSES
    if (error.name === 'MongoNetworkError') {
      return res.status(503).json({
        success: false,
        message: 'Database connection issue. Please try again.'
      });
    }
    
    if (error.message.includes('replica set') || error.message.includes('Transaction numbers')) {
      return res.status(503).json({
        success: false,
        message: 'Payment service temporarily unavailable. Please try again.'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Payment processing failed: ' + error.message,
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
    
  } finally {
    //  ALWAYS END SESSION
    if (session) {
      await session.endSession();
    }
  }
});

//  Helper function to check MongoDB replica set status
async function checkReplicaSetStatus() {
  try {
    const admin = mongoose.connection.db.admin();
    const result = await admin.replSetGetStatus();
    return result.ok === 1;
  } catch (error) {
    console.log('⚠️ MongoDB transactions not available (standalone mode)');
    return false;
  }
}


// Get payment details by payment ID
router.get('/:paymentId', async (req, res) => {
  try {
    const { paymentId } = req.params;

    const payment = await Payment.findOne({ paymentId })
      .populate('bookingId')
      .populate('userId', 'name email phone');

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found'
      });
    }

    res.json({
      success: true,
      payment
    });

  } catch (error) {
    console.error(' Error fetching payment:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch payment details',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// Get all payments for a user
router.get('/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { status, limit = 20, page = 1 } = req.query;

    let filter = { userId };
    if (status) filter.status = status;

    const payments = await Payment.find(filter)
      .populate('bookingId')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const totalPayments = await Payment.countDocuments(filter);

    res.json({
      success: true,
      payments,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalPayments / limit),
        totalPayments,
        hasNextPage: page < Math.ceil(totalPayments / limit),
        hasPrevPage: page > 1
      }
    });

  } catch (error) {
    console.error(' Error fetching user payments:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch payments',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// Refund payment endpoint (for future use)
router.post('/refund/:paymentId', async (req, res) => {
  try {
    const { paymentId } = req.params;
    const { refundAmount, reason } = req.body;

    const payment = await Payment.findOne({ paymentId });
    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found'
      });
    }

    if (payment.status !== 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Can only refund completed payments'
      });
    }

    const refundAmountNum = refundAmount || payment.amount;
    
    if (refundAmountNum > payment.amount) {
      return res.status(400).json({
        success: false,
        message: 'Refund amount cannot exceed payment amount'
      });
    }

    // Update payment record
    payment.status = 'refunded';
    payment.refundAmount = refundAmountNum;
    payment.notes = reason || 'Refund processed';
    await payment.save();

    // Update booking status
    const booking = await Booking.findById(payment.bookingId);
    if (booking) {
      booking.status = 'cancelled';
      await booking.save();
    }

    res.json({
      success: true,
      message: 'Refund processed successfully',
      payment
    });

  } catch (error) {
    console.error(' Refund processing error:', error);
    res.status(500).json({
      success: false,
      message: 'Refund processing failed',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

module.exports = router;
