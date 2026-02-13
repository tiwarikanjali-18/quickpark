import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Car, MapPin, Clock, Shield, AlertCircle, CheckCircle } from "lucide-react";
import logoImg from "../assets/logo.jpg";
import { Link } from 'react-router-dom';
export function LandingPage({ onNavigateToAuth }) {
  const [error, setError] = useState("");
  const [currentFeature, setCurrentFeature] = useState(0);

  // Enhanced features data
  const features = [
    {
      title: "Real-time Availability",
      description: "Check live parking spot availability instantly",
      icon: MapPin,
      color: "green",
      benefits: ["Live updates", "Spot reservations"]
    },
    {
      title: "Instant Booking",
      description: "Reserve your spot in seconds with smart booking",
      icon: Clock,
      color: "blue",
      benefits: ["Quick booking", "Time flexibility", "Auto-extension"]
    },
    {
      title: "Secure Payments",
      description: "Safe and encrypted transactions with multiple options",
      icon: Shield,
      color: "purple",
      benefits: ["Bank-level security", "Multiple payment methods", "Instant receipts"]
    }
  ];

  // Auto-rotate features
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentFeature((prev) => (prev + 1) % features.length);
    }, 4000);

    return () => clearInterval(interval);
  }, [features.length]);

  const handleAuthChoice = (type) => {
    try {
      setError("");
      localStorage.setItem("authType", type);
      localStorage.setItem("lastVisit", new Date().toISOString());
      onNavigateToAuth(type);
    } catch (err) {
      setError("Something went wrong. Please try again.");
      console.error("Auth navigation error:", err);
    }
  };

  const handleGetStarted = () => {
    const authSection = document.getElementById('auth-section');
    if (authSection) {
      authSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50">
      {/* Hero Section */}
      <div className="flex min-h-screen">
        {/* Left Side - Enhanced with Your Logo */}
        <div className="flex-1 flex items-center justify-center p-8 lg:p-12 relative overflow-hidden">
          <div className="relative text-center max-w-2xl">
            {/* Enhanced Background Pattern */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.1 }}
              transition={{ duration: 1 }}
              className="absolute inset-0 grid grid-cols-12 gap-2"
            >
              {Array.from({ length: 48 }, (_, i) => (
                <motion.div
                  key={i}
                  initial={{ scale: 0, rotate: 0 }}
                  animate={{ 
                    scale: [0, 1, 0.8], 
                    rotate: [0, 180, 360],
                    opacity: [0, 0.3, 0.1]
                  }}
                  transition={{ 
                    duration: 2, 
                    delay: i * 0.05,
                    repeat: Infinity,
                    repeatDelay: 5
                  }}
                  className="w-2 h-2 bg-gradient-to-r from-[#1e3a8a] to-blue-400 rounded-full"
                />
              ))}
            </motion.div>

            {/* Replace the Car icon with your actual logo */}
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="relative z-10 mb-12"
            >
              <motion.div
                animate={{ 
                  rotate: [0, 3, -3, 0], 
                  scale: [1, 1.08, 1],
                  boxShadow: [
                    "0 20px 25px -5px rgba(0, 0, 0, 0.1)",
                    "0 25px 50px -12px rgba(30, 58, 138, 0.25)",
                    "0 20px 25px -5px rgba(0, 0, 0, 0.1)"
                  ]
                }}
                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                className="inline-flex items-center justify-center w-36 h-36 bg-white rounded-3xl mb-8 shadow-2xl p-4"
              >
                
                <img 
                  src={logoImg} 
                  alt="QuickPark Logo" 
                  className="w-28 h-28 object-contain"
                />
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.4 }}
                className="text-6xl lg:text-7xl font-bold bg-gradient-to-r from-[#1e3a8a] to-blue-600 bg-clip-text text-transparent mb-6"
              >
                QuickPark
              </motion.h1>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.6 }}
                className="text-2xl text-slate-600 mb-8 font-medium"
              >
                Your smart parking companion for the modern world
              </motion.p>

              <motion.button
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.8 }}
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleGetStarted}
                className="bg-gradient-to-r from-[#1e3a8a] to-blue-600 text-white px-8 py-4 rounded-full text-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
              >
                Get Started Today
              </motion.button>
            </motion.div>

            {/* Enhanced Features Showcase */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 1 }}
              className="relative z-10"
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentFeature}
                  initial={{ opacity: 0, x: 50 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -50 }}
                  transition={{ duration: 0.5 }}
                  className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20"
                >
                  <div className="flex items-center justify-center mb-4">
                    {React.createElement(features[currentFeature].icon, {
                      className: `w-12 h-12 text-${features[currentFeature].color}-600`
                    })}
                  </div>
                  <h3 className="text-xl font-bold text-slate-800 mb-2">
                    {features[currentFeature].title}
                  </h3>
                  <p className="text-slate-600 mb-4">
                    {features[currentFeature].description}
                  </p>
                  <div className="flex flex-wrap gap-2 justify-center">
                    {features[currentFeature].benefits.map((benefit, idx) => (
                      <span
                        key={idx}
                        className={`px-3 py-1 rounded-full text-xs bg-${features[currentFeature].color}-100 text-${features[currentFeature].color}-700 font-medium`}
                      >
                        {benefit}
                      </span>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Feature indicators */}
              <div className="flex justify-center mt-4 space-x-2">
                {features.map((_, idx) => (
                  <motion.button
                    key={idx}
                    whileHover={{ scale: 1.2 }}
                    onClick={() => setCurrentFeature(idx)}
                    className={`w-3 h-3 rounded-full transition-all duration-300 ${
                      idx === currentFeature ? 'bg-[#1e3a8a]' : 'bg-slate-300'
                    }`}
                  />
                ))}
              </div>
            </motion.div>

            {/* Floating Elements - Replace some with your logo */}
            {[
              { icon: () => <img src={logoImg} alt="QuickPark" className="w-8 h-8" />, position: "top-1/4 left-8", delay: 0 },
              { icon: MapPin, position: "top-1/3 right-8", delay: 2 },
              { icon: Clock, position: "bottom-1/4 left-12", delay: 4 },
            ].map(({ icon: Icon, position, delay }, idx) => (
              <motion.div
                key={idx}
                animate={{
                  y: [-10, 10, -10],
                  rotate: [-5, 5, -5],
                  scale: [1, 1.1, 1]
                }}
                transition={{
                  duration: 4 + idx,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay
                }}
                className={`absolute ${position} opacity-20`}
              >
                {typeof Icon === 'function' ? <Icon /> : <Icon className="w-8 h-8 text-[#1e3a8a]" />}
              </motion.div>
            ))}
          </div>
        </div>

        {/* Right Side - Enhanced Auth Section */}
        <div id="auth-section" className="flex-1 flex items-center justify-center p-8 lg:p-12">
          <div className="w-full max-w-md space-y-8">
            {/* Add small logo in auth section header */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              className="space-y-6"
            >
              <div className="flex items-center gap-3 mb-4">
                <img 
                  src={logoImg} 
                  alt="QuickPark" 
                  className="w-10 h-10 object-contain"
                />
                <span className="text-lg font-bold text-[#1e3a8a]">QuickPark</span>
              </div>
              
              <motion.h1
                initial={{ opacity: 0, y: -30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="text-4xl lg:text-5xl font-bold text-[#1e3a8a] leading-tight"
              >
                Welcome to QuickPark
              </motion.h1>
              
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.4 }}
                className="text-xl text-slate-600 leading-relaxed"
              >
                Book your parking slot in seconds and never worry about parking again
              </motion.p>
            </motion.div>

            {/* Error Display */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg flex items-center space-x-2"
                >
                  <AlertCircle className="w-5 h-5" />
                  <span>{error}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Enhanced Action Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.8 }}
              className="space-y-4"
            >
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <button
                  className="w-full bg-gradient-to-r from-[#1e3a8a] to-blue-600 hover:from-[#1e3a8a]/90 hover:to-blue-600/90 text-white h-14 text-lg font-semibold rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl hover:shadow-[#1e3a8a]/25 flex items-center justify-center space-x-2"
                  onClick={() => handleAuthChoice("login")}
                >
                  <span>Login to Your Account</span>
                  <CheckCircle className="w-5 h-5" />
                </button>
              </motion.div>

              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <button
                  className="w-full border-2 border-[#1e3a8a] text-[#1e3a8a] hover:bg-[#1e3a8a] hover:text-white h-14 text-lg font-semibold rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl hover:shadow-[#1e3a8a]/25 flex items-center justify-center space-x-2"
                  onClick={() => handleAuthChoice("register")}
                >
                  <span>Create New Account</span>
                  <Car className="w-5 h-5" />
                </button>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </div>
<footer className="bg-gray-50 border-t text-center py-6 text-gray-500 text-sm mt-12">
  <div className="max-w-4xl mx-auto">
    <p className="mb-2">&copy; 2025 QuickPark. All rights reserved.</p>
    <div className="flex justify-center space-x-4 text-xs">
      <Link to="/privacy" className="hover:text-gray-700 transition-colors">
        Privacy Policy
      </Link>
      <Link to="/terms" className="hover:text-gray-700 transition-colors">
        Terms of Service
      </Link>
      <Link to="/admin/login" className="opacity-30 hover:opacity-70 transition-opacity">
        Admin
      </Link>
    </div>
  </div>
</footer>

    </div>
  );
}


export default LandingPage;
