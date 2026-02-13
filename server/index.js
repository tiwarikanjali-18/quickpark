const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const http = require('http');
const socketIo = require('socket.io');

const app = express();

const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: 'http://localhost:3000',
    methods: ['GET', 'POST']
  }
});

app.set('socketio', io);

// Import routes
const User = require("./models/user");
const bookingRoutes = require("./routes/booking");
const locationRoutes = require("./routes/locations");
const paymentRoutes = require('./routes/payment'); 
const adminRoutes = require("./routes/admin");
const slotRoutes = require("./routes/slots");
const realTimeSlotsRoutes = require('./routes/realTimeSlots');

// Enhanced middleware with larger limits
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));

// Test route
app.get("/", (req, res) => res.send("Real-Time API is working 🚀"));

// Socket.IO real-time connections
io.on('connection', (socket) => {
  console.log('📱 Admin connected for real-time updates:', socket.id);
  
  socket.on('join-admin', () => {
    socket.join('admin-room');
    console.log(`Admin ${socket.id} joined real-time room`);
  });
  
  socket.on('disconnect', () => {
    console.log('📱 Admin disconnected:', socket.id);
  });
});

//  CORRECTED ROUTE REGISTRATION ORDER
// Admin routes (with priority)
app.use('/api/realtime-slots', realTimeSlotsRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/admin/slots", slotRoutes);

// Location routes
app.use("/api/locations", locationRoutes);

//  FIXED: Corrected booking route registration
// Add debugging middleware
// In server.js - Add this missing line
app.use('/api/bookings', (req, res, next) => {
  console.log('🔍 Booking route middleware debug:', {
    method: req.method,
    url: req.url,
    path: req.path,
    body: req.body,
    contentType: req.get('Content-Type')
  });
  next();
});

//  ADD THIS MISSING LINE:
app.use('/api/bookings', bookingRoutes);



app.use('/api/payment', (req, res, next) => {
  console.log('🔍 Payment route middleware debug:', {
    method: req.method,
    url: req.url,
    contentType: req.get('Content-Type'),
    bodyExists: req.body !== undefined,
    bodySize: req.get('Content-Length'),
    body: req.body
  });
  next();
});

app.use('/api/payment', paymentRoutes); 
// Your existing auth routes
app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ 
        success: false, 
        message: 'User already exists with this email' 
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    
    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      phoneNumber: phone,
      status: 'active'
    });

    await newUser.save();

    const token = jwt.sign(
      { userId: newUser._id, email: newUser.email },
      process.env.JWT_SECRET || 'quickpark-secret-key',
      { expiresIn: '24h' }
    );

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      token,
      user: {
        id: newUser._id,
        email: newUser.email,
        name: newUser.name,
        phoneNumber: newUser.phoneNumber
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error during registration' 
    });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    console.log('Login attempt for:', email);
    
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid email or password' 
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid email or password' 
      });
    }

    const token = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET || 'quickpark-secret-key',
      { expiresIn: '24h' }
    );

    user.lastLogin = new Date();
    await user.save();

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        phoneNumber: user.phoneNumber
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error during login' 
    });
  }
});
// Add these routes after your existing login route in your server file

// Email Verification Route for Forgot Password
app.post("/api/auth/verify-email", async (req, res) => {
  console.log("=== EMAIL VERIFICATION DEBUG ===");
  console.log("Request body:", req.body);
  
  try {
    const { email } = req.body;
    console.log("Email received:", email);
    
    // Check if we can connect to database
    const userCount = await User.countDocuments();
    console.log("Total users in database:", userCount);
    
    // Get all users for debugging
    const allUsers = await User.find({});
    console.log("All users:");
    allUsers.forEach(user => {
      console.log(`- Email: "${user.email}", Name: "${user.name}"`);
    });
    
    // Normalize email
    const normalizedEmail = email.toLowerCase().trim();
    
    // Try to find user
    const user = await User.findOne({ email: normalizedEmail });
    console.log("User found with normalized email:", user ? "YES" : "NO");
    
    // Try case-insensitive search as backup
    if (!user) {
      const userCaseInsensitive = await User.findOne({ 
        email: { $regex: new RegExp(`^${normalizedEmail}$`, 'i') }
      });
      
      if (userCaseInsensitive) {
        console.log("Email verification SUCCESS (case-insensitive)");
        return res.json({
          success: true,
          message: "Email verified successfully"
        });
      }
    } else {
      console.log("Email verification SUCCESS");
      return res.json({
        success: true,
        message: "Email verified successfully"
      });
    }
    
    console.log("Email verification FAILED");
    res.status(404).json({
      success: false,
      message: "Email not found. Please check your email or register first."
    });
    
  } catch (error) {
    console.error("Email verification error:", error);
    res.status(500).json({
      success: false,
      message: "Server error during email verification"
    });
  }
});

// Direct Password Reset Route
app.post("/api/auth/reset-password-direct", async (req, res) => {
  try {
    let { email, newPassword } = req.body;
    
    console.log("Resetting password for:", email);
    
    // Normalize email
    email = email.toLowerCase().trim();
    
    // Hash the new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    
    // Update the password in database
    const user = await User.findOneAndUpdate(
      { email }, 
      { 
        password: hashedPassword,
        updatedAt: new Date()
      },
      { new: true }
    );
    
    if (user) {
      console.log("Password updated successfully for:", email);
      res.json({ 
        success: true, 
        message: "Password updated successfully" 
      });
    } else {
      // Try case-insensitive search
      const userCaseInsensitive = await User.findOneAndUpdate(
        { email: { $regex: new RegExp(`^${email}$`, 'i') } },
        { 
          password: hashedPassword,
          updatedAt: new Date()
        },
        { new: true }
      );
      
      if (userCaseInsensitive) {
        console.log("Password updated successfully for:", email);
        res.json({ 
          success: true, 
          message: "Password updated successfully" 
        });
      } else {
        res.status(404).json({ 
          success: false, 
          message: "User not found" 
        });
      }
    }
  } catch (error) {
    console.error("Password reset error:", error);
    res.status(500).json({ 
      success: false, 
      message: "Failed to reset password" 
    });
  }
});

// Test route
app.get("/api/test", (req, res) => {
  try {
    res.json({ 
      message: " Real-Time Server is working!", 
      timestamp: new Date().toISOString(),
      realTime: "Socket.IO enabled",
      registeredRoutes: [
        "/api/admin/dashboard",
        "/api/admin/bookings", 
        "/api/admin/users",
        "/api/admin/locations",
        "/api/admin/slots",
        "/api/locations",
        "/api/booking/book",  //  Updated to match frontend
        "/api/auth/login",
        "/api/auth/register",
        "/api/auth/verify-email",        // NEW
      "/api/auth/reset-password-direct" // NEW
      ]
    });
  } catch (error) {
    res.json({
      message: " Real-Time Server is working!",
      error: "Mumbai locations data not found",
      timestamp: new Date().toISOString(),
      realTime: "Socket.IO enabled"
    });
  }
});

const PORT = process.env.PORT || 5000;

// Connect to MongoDB and start server with Socket.IO
mongoose.set('strictQuery', false);

mongoose.connect("mongodb://localhost:27017/quickpark")
  .then(() => {
    console.log(" MongoDB connected with relaxed populate rules");
    
    server.listen(PORT, () => {
      console.log(`🚀 Real-Time Server running on http://localhost:${PORT}`);
      console.log("⚡ Socket.IO enabled for live updates");
      console.log("📊 Admin Dashboard: http://localhost:5000/api/admin/dashboard?adminToken=QUICKPARK_ADMIN_2025");
      console.log("🎯 Booking API: http://localhost:5000/api/booking/book");  //  Updated
      console.log("🔐 Login: POST http://localhost:5000/api/auth/login");
      console.log("📝 Register: POST http://localhost:5000/api/auth/register");
    });
  })
  .catch(err => {
    console.error(" MongoDB connection error:", err);
    process.exit(1);
  });
