// src/components/AuthPage.jsx
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Lock, Mail, User, Eye, EyeOff, CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import axios from "axios";
import logoImg from "../assets/logo.jpg";

function AuthPage() {
  const [authType, setAuthType] = useState("login");
  const [currentStep, setCurrentStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmNewPassword, setShowConfirmNewPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);
  const [registrationSuccess, setRegistrationSuccess] = useState(false);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    fullName: "",
    phone: "",
    newPassword: "",
    confirmNewPassword: "",
  });

  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");
  const [passwordStrength, setPasswordStrength] = useState(0);

  const navigate = useNavigate();

  const registrationSteps = [
    { step: 1, title: "Personal Info", fields: ["fullName", "email"] },
    { step: 2, title: "Security", fields: ["password", "confirmPassword"] },
    { step: 3, title: "Contact", fields: ["phone"] }
  ];

  useEffect(() => {
    const savedAuthType = localStorage.getItem("authType");
    if (savedAuthType) setAuthType(savedAuthType);
    const rememberedEmail = localStorage.getItem("rememberedUser");
    if (rememberedEmail) {
      setFormData(prev => ({ ...prev, email: rememberedEmail }));
    }
  }, []);

  const calculatePasswordStrength = (password) => {
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;
    return strength;
  };

  const validateField = (name, value) => {
    const errors = {};
    switch (name) {
      case "email":
        if (!value) errors.email = "Email is required";
        else if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/i.test(value))
          errors.email = "Please enter a valid email address";
        break;

      case "password":
      case "newPassword":
        if (!value) errors[name] = "Password is required";
        else if (value.length < 8) errors[name] = "Password must be at least 8 characters";
        else if (!/[A-Z]/.test(value)) errors[name] = "Password must contain at least 1 uppercase letter";
        else if (!/[a-z]/.test(value)) errors[name] = "Password must contain at least 1 lowercase letter";
        else if (!/[0-9]/.test(value)) errors[name] = "Password must contain at least 1 number";
        else if (!/[!@#$%^&*(),.?":{}|<>]/.test(value)) errors[name] = "Password must contain at least 1 special character";
        break;

      case "confirmPassword":
        if (!value) errors.confirmPassword = "Confirm Password is required";
        else if (value !== formData.password) errors.confirmPassword = "Passwords do not match";
        break;

      case "confirmNewPassword":
        if (!value) errors.confirmNewPassword = "Confirm New Password is required";
        else if (value !== formData.newPassword) errors.confirmNewPassword = "Passwords do not match";
        break;

      case "fullName":
        if (!value) errors.fullName = "Full name is required";
        else if (!/^[A-Za-z]{2,}( [A-Za-z]{2,})?$/.test(value))
          errors.fullName = "Full name should have only letters";
        break;

      case "phone":
        if (!value) errors.phone = "Phone number is required";
        else {
          const digits = value.replace(/\D/g, "");
          if (digits.length !== 10) errors.phone = "Phone number must be exactly 10 digits";
        }
        break;

      default:
        break;
    }
    return errors;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    const errors = validateField(name, value);
    setFieldErrors(prev => ({ ...prev, [name]: errors[name] || null }));
    if (name === "password" || name === "newPassword") setPasswordStrength(calculatePasswordStrength(value));
    setError("");
  };

  const handleFieldBlur = (e) => {
    const { name, value } = e.target;
    const errors = validateField(name, value);
    setFieldErrors(prev => ({ ...prev, ...errors }));
  };

  const isStepValid = () => {
    const fields = registrationSteps[currentStep - 1]?.fields || [];
    return fields.every(field => formData[field] && !fieldErrors[field]);
  };

  const handleNextStep = () => {
    if (isStepValid() && currentStep < 3) setCurrentStep(prev => prev + 1);
  };

  const handlePrevStep = () => {
    if (currentStep > 1) setCurrentStep(prev => prev - 1);
  };

  const handleVerifyEmail = async () => {
    if (!formData.email) return setError("Please enter your email address");
    try {
      setIsLoading(true);
      setError("");
      const { data } = await axios.post("http://localhost:5000/api/auth/verify-email", { email: formData.email.trim().toLowerCase() });
      if (data.success) setEmailVerified(true);
      else setError(data.message || "Email not found. Please check or register first.");
    } catch (err) {
      setError(err.response?.data?.message || "Email verification failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!formData.newPassword || !formData.confirmNewPassword) return setError("Please fill in all fields");
    if (formData.newPassword !== formData.confirmNewPassword) return setError("Passwords do not match");
    if (passwordStrength < 2) return setError("Please choose a stronger password");

    try {
      setIsLoading(true);
      const { data } = await axios.post("http://localhost:5000/api/auth/reset-password-direct", {
        email: formData.email.trim().toLowerCase(),
        newPassword: formData.newPassword
      });
      if (data.success) {
        alert("Password reset successful! You can now login.");
        setShowForgotPassword(false);
        setEmailVerified(false);
        setAuthType("login");
        setFormData(prev => ({ ...prev, newPassword: "", confirmNewPassword: "", password: "" }));
      } else setError(data.message || "Failed to reset password");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to reset password");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    if (authType === "register" && currentStep < 3) {
      handleNextStep();
      setIsLoading(false);
      return;
    }

    if (authType === "register" && formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      setIsLoading(false);
      return;
    }

    if (authType === "register" && passwordStrength < 2) {
      setError("Please choose a stronger password");
      setIsLoading(false);
      return;
    }

    try {
      if (authType === "login") {
        const { data } = await axios.post("http://localhost:5000/api/auth/login", {
          email: formData.email.trim().toLowerCase(),
          password: formData.password
        });
        if (data.success) {
          localStorage.setItem("user", JSON.stringify(data.user));
          localStorage.setItem("token", data.token);
          localStorage.setItem("loggedIn", "true");
          navigate("/booking");
        } else setError(data.message || "Login failed");
      } else {
        const { data } = await axios.post("http://localhost:5000/api/auth/register", {
          name: formData.fullName,
          email: formData.email.trim().toLowerCase(),
          password: formData.password,
          phone: formData.phone
        });
        if (data.success) {
          setRegistrationSuccess(true);
          setFormData(prev => ({ ...prev, password: "", confirmPassword: "", fullName: "", phone: "" }));
          setTimeout(() => {
            setAuthType("login");
            setCurrentStep(1);
            setRegistrationSuccess(false);
            setError("");
            setFieldErrors({});
            localStorage.setItem("authType", "login");
          }, 3000);
        } else setError(data.message || "Registration failed");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const switchAuthType = () => {
    const newType = authType === "login" ? "register" : "login";
    setAuthType(newType);
    setCurrentStep(1);
    localStorage.setItem("authType", newType);
    setError("");
    setFieldErrors({});
    setShowForgotPassword(false);
    setRegistrationSuccess(false);
    setEmailVerified(false);
  };

  if (showForgotPassword) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 flex items-center justify-center p-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-2xl p-8 shadow-xl max-w-md w-full"
        >
          <div className="text-center mb-6">
            <div className="w-16 h-16 mx-auto bg-gradient-to-br from-[#1e3a8a] to-blue-600 rounded-2xl p-3 mb-4 shadow-lg">
              <img 
                src={logoImg} 
                alt="QuickPark Logo" 
                className="w-full h-full object-contain filter brightness-0 invert"
              />
            </div>
          </div>

          <h2 className="text-2xl font-bold text-slate-800 mb-4 text-center">
            {!emailVerified ? "Reset Password" : "Create New Password"}
          </h2>
          <p className="text-slate-600 mb-6 text-center">
            {!emailVerified 
              ? "Enter your registered email address to reset your password"
              : "Email verified! Now create your new password"
            }
          </p>
          
          <div className="space-y-4">
            {!emailVerified ? (
              <>
                <div>
                  <input
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="Enter your registered email"
                    className="h-12 w-full px-4 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]/40"
                  />
                </div>
                
                {error && (
                  <div className="text-red-500 text-sm text-center">{error}</div>
                )}
                
                <div className="flex space-x-3">
                  <button
                    onClick={() => {
                      setShowForgotPassword(false);
                      setEmailVerified(false);
                      setError("");
                    }}
                    className="flex-1 h-12 border border-slate-300 text-slate-700 rounded-md hover:bg-slate-50 transition-all"
                  >
                    Cancel
                  </button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleVerifyEmail}
                    disabled={isLoading || !formData.email}
                    className="flex-1 bg-[#1e3a8a] text-white h-12 rounded-md hover:bg-[#1e3a8a]/90 transition-all disabled:opacity-50 flex items-center justify-center"
                  >
                    {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Verify Email"}
                  </motion.button>
                </div>
              </>
            ) : (
              <>
                <div className="bg-green-50 border border-green-200 text-green-700 p-3 rounded-lg flex items-center space-x-2 mb-4">
                  <CheckCircle className="w-4 h-4" />
                  <span className="text-sm">Email verified successfully!</span>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">New Password</label>
                  <div className="relative">
                    <input
                      name="newPassword"
                      type={showNewPassword ? "text" : "password"}
                      value={formData.newPassword}
                      onChange={handleInputChange}
                      onBlur={handleFieldBlur}
                      placeholder="Enter new password"
                      className={`h-12 w-full px-4 pr-12 border rounded-md focus:outline-none focus:ring-2 transition-all ${
                        fieldErrors.newPassword 
                          ? 'border-red-300 focus:ring-red-400' 
                          : 'border-slate-300 focus:ring-[#1e3a8a]/40'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-500 hover:text-slate-700"
                    >
                      {showNewPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                  {fieldErrors.newPassword && (
                    <p className="text-red-500 text-xs flex items-center">
                      <AlertCircle className="w-3 h-3 mr-1" />
                      {fieldErrors.newPassword}
                    </p>
                  )}

                  {formData.newPassword && (
                    <div className="mt-2">
                      <div className="flex space-x-1 mb-1">
                        {[1,2,3,4].map(level => (
                          <div
                            key={level}
                            className={`h-2 flex-1 rounded transition-all ${
                              passwordStrength >= level 
                                ? level <= 1 ? 'bg-red-500' : level <= 2 ? 'bg-yellow-500' : level <= 3 ? 'bg-blue-500' : 'bg-green-500'
                                : 'bg-gray-200'
                            }`}
                          />
                        ))}
                      </div>
                      <p className="text-xs text-gray-600">
                        Password strength: {
                          passwordStrength === 0 ? 'Very Weak' :
                          passwordStrength === 1 ? 'Weak' :
                          passwordStrength === 2 ? 'Fair' :
                          passwordStrength === 3 ? 'Good' : 'Strong'
                        }
                      </p>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Confirm New Password</label>
                  <div className="relative">
                    <input
                      name="confirmNewPassword"
                      type={showConfirmNewPassword ? "text" : "password"}
                      value={formData.confirmNewPassword}
                      onChange={handleInputChange}
                      onBlur={handleFieldBlur}
                      placeholder="Confirm new password"
                      className={`h-12 w-full px-4 pr-12 border rounded-md focus:outline-none focus:ring-2 transition-all ${
                        fieldErrors.confirmNewPassword 
                          ? 'border-red-300 focus:ring-red-400' 
                          : 'border-slate-300 focus:ring-[#1e3a8a]/40'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmNewPassword(!showConfirmNewPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-500 hover:text-slate-700"
                    >
                      {showConfirmNewPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                  {fieldErrors.confirmNewPassword && (
                    <p className="text-red-500 text-xs flex items-center">
                      <AlertCircle className="w-3 h-3 mr-1" />
                      {fieldErrors.confirmNewPassword}
                    </p>
                  )}
                </div>

                {error && (
                  <div className="text-red-500 text-sm text-center">{error}</div>
                )}
                
                <div className="flex space-x-3">
                  <button
                    onClick={() => {
                      setEmailVerified(false);
                      setError("");
                      setFormData(prev => ({
                        ...prev,
                        newPassword: "",
                        confirmNewPassword: ""
                      }));
                    }}
                    className="flex-1 h-12 border border-slate-300 text-slate-700 rounded-md hover:bg-slate-50 transition-all"
                  >
                    Back
                  </button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleResetPassword}
                    disabled={isLoading || !formData.newPassword || !formData.confirmNewPassword}
                    className="flex-1 bg-[#1e3a8a] text-white h-12 rounded-md hover:bg-[#1e3a8a]/90 transition-all disabled:opacity-50 flex items-center justify-center"
                  >
                    {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Reset Password"}
                  </motion.button>
                </div>
              </>
            )}
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 flex">
      {/* Left Branding */}
      <div className="flex-1 flex items-center justify-center p-8 lg:p-12 relative overflow-hidden">
        <div className="relative">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.1 }}
            transition={{ duration: 1 }}
            className="absolute inset-0 grid grid-cols-8 gap-4"
          >
            {Array.from({ length: 32 }, (_, i) => (
              <motion.div
                key={i}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.5, delay: i * 0.02 }}
                className="w-2 h-2 bg-[#1e3a8a] rounded-full opacity-20"
              />
            ))}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="relative z-10 text-center"
          >
            <motion.div
              animate={{ 
                rotate: [0, 5, -5, 0],
                scale: [1, 1.05, 1],
              }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="inline-flex items-center justify-center w-24 h-24 bg-white rounded-2xl mb-6 shadow-xl p-3"
            >
              <img 
                src={logoImg} 
                alt="QuickPark Logo" 
                className="w-full h-full object-contain"
              />
            </motion.div>
            <h2 className="text-4xl font-bold bg-gradient-to-r from-[#1e3a8a] to-blue-600 bg-clip-text text-transparent mb-2">
              QuickPark
            </h2>
            <p className="text-slate-600 text-lg">Your smart parking companion</p>
          </motion.div>
        </div>
      </div>

      {/* Right Form Section */}
      <div className="flex-1 flex items-center justify-center p-8 lg:p-12">
        <div className="w-full max-w-md">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
              <button
                onClick={() => navigate("/")}
                className="text-[#1e3a8a] hover:text-[#1e3a8a]/80 hover:bg-[#1e3a8a]/5 p-2 flex items-center rounded-md transition-all"
                aria-label="Back to Landing Page"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Landing
              </button>
              
              <div className="flex items-center gap-2">
                <img 
                  src={logoImg} 
                  alt="QuickPark" 
                  className="w-8 h-8 object-contain"
                />
                <span className="text-[#1e3a8a] font-bold">QuickPark</span>
              </div>
            </div>

            {/* Registration Success Message */}
            <AnimatePresence>
              {registrationSuccess && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="bg-green-50 border border-green-200 text-green-700 p-4 rounded-lg flex items-center space-x-2 mb-6"
                >
                  <CheckCircle className="w-5 h-5" />
                  <div>
                    <p className="font-medium">Registration Successful! 🎉</p>
                    <p className="text-sm">Redirecting to login form...</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* FIXED: Hide form content during registration success */}
            {!registrationSuccess && (
              <>
                {/* Multi-step progress for registration */}
                {authType === "register" && (
                  <div className="mb-6">
                    <div className="flex items-center justify-between">
                      {registrationSteps.map((stepInfo) => (
                        <div key={stepInfo.step} className="flex items-center">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all ${
                            stepInfo.step <= currentStep 
                              ? 'bg-[#1e3a8a] text-white' 
                              : 'bg-gray-200 text-gray-400'
                          }`}>
                            {stepInfo.step}
                          </div>
                          <span className={`ml-2 text-xs transition-all ${
                            stepInfo.step <= currentStep ? 'text-[#1e3a8a]' : 'text-gray-400'
                          }`}>
                            {stepInfo.title}
                          </span>
                          {stepInfo.step < registrationSteps.length && (
                            <div className={`w-8 h-0.5 mx-2 transition-all ${
                              stepInfo.step < currentStep ? 'bg-[#1e3a8a]' : 'bg-gray-200'
                            }`} />
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <motion.div
                  key={`${authType}-${currentStep}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  className="space-y-6"
                >
                  <div className="space-y-2">
                    <h1 className="text-3xl text-[#1e3a8a]">
                      {authType === "login" ? "Welcome Back" : `Create Account - Step ${currentStep}`}
                    </h1>
                    <p className="text-slate-600">
                      {authType === "login"
                        ? "Sign in to your QuickPark account"
                        : registrationSteps[currentStep - 1]?.title === "Personal Info" 
                          ? "Tell us about yourself"
                          : registrationSteps[currentStep - 1]?.title === "Security"
                          ? "Secure your account"
                          : "Contact information"}
                    </p>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-5" aria-label={`${authType} form`}>
                    {/* Step 1: Personal Info */}
                    {(authType === "login" || (authType === "register" && currentStep === 1)) && (
                      <>
                        {authType === "register" && (
                          <div className="space-y-2">
                            <label htmlFor="fullName" className="flex items-center space-x-2 text-sm font-medium text-slate-700">
                              <User className="w-4 h-4 text-[#1e3a8a]" />
                              <span>Full Name</span>
                            </label>
                            <input
                              id="fullName"
                              name="fullName"
                              type="text"
                              value={formData.fullName}
                              onChange={handleInputChange}
                              onBlur={handleFieldBlur}
                              required
                              placeholder="Enter your full name"
                              className={`h-12 w-full px-4 border rounded-md focus:outline-none focus:ring-2 transition-all ${
                                fieldErrors.fullName 
                                  ? 'border-red-300 focus:ring-red-400' 
                                  : 'border-slate-300 focus:ring-[#1e3a8a]/40'
                              }`}
                            />
                            {fieldErrors.fullName && (
                              <p className="text-red-500 text-xs flex items-center">
                                <AlertCircle className="w-3 h-3 mr-1" />
                                {fieldErrors.fullName}
                              </p>
                            )}
                          </div>
                        )}

                        <div className="space-y-2">
                          <label htmlFor="email" className="flex items-center space-x-2 text-sm font-medium text-slate-700">
                            <Mail className="w-4 h-4 text-[#1e3a8a]" />
                            <span>Email</span>
                          </label>
                          <input
                            id="email"
                            name="email"
                            type="email"
                            value={formData.email}
                            onChange={handleInputChange}
                            onBlur={handleFieldBlur}
                            required
                            placeholder="Enter your email"
                            className={`h-12 w-full px-4 border rounded-md focus:outline-none focus:ring-2 transition-all ${
                              fieldErrors.email 
                                ? 'border-red-300 focus:ring-red-400' 
                                : 'border-slate-300 focus:ring-[#1e3a8a]/40'
                            }`}
                          />
                          {fieldErrors.email && (
                            <p className="text-red-500 text-xs flex items-center">
                              <AlertCircle className="w-3 h-3 mr-1" />
                              {fieldErrors.email}
                            </p>
                          )}
                        </div>
                      </>
                    )}

                    {/* Step 2: Security */}
                    {(authType === "login" || (authType === "register" && currentStep === 2)) && (
                      <>
                        <div className="space-y-2">
                          <label htmlFor="password" className="flex items-center space-x-2 text-sm font-medium text-slate-700">
                            <Lock className="w-4 h-4 text-[#1e3a8a]" />
                            <span>Password</span>
                          </label>
                          <div className="relative">
                            <input
                              id="password"
                              name="password"
                              type={showPassword ? "text" : "password"}
                              value={formData.password}
                              onChange={handleInputChange}
                              onBlur={handleFieldBlur}
                              required
                              placeholder="Enter your password"
                              className={`h-12 w-full px-4 pr-12 border rounded-md focus:outline-none focus:ring-2 transition-all ${
                                fieldErrors.password 
                                  ? 'border-red-300 focus:ring-red-400' 
                                  : 'border-slate-300 focus:ring-[#1e3a8a]/40'
                              }`}
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword(!showPassword)}
                              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-500 hover:text-slate-700"
                            >
                              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                            </button>
                          </div>
                          {fieldErrors.password && (
                            <p className="text-red-500 text-xs flex items-center">
                              <AlertCircle className="w-3 h-3 mr-1" />
                              {fieldErrors.password}
                            </p>
                          )}

                          {/* Password Strength Indicator */}
                          {authType === "register" && formData.password && (
                            <div className="mt-2">
                              <div className="flex space-x-1 mb-1">
                                {[1,2,3,4].map(level => (
                                  <div
                                    key={level}
                                    className={`h-2 flex-1 rounded transition-all ${
                                      passwordStrength >= level 
                                        ? level <= 1 ? 'bg-red-500' : level <= 2 ? 'bg-yellow-500' : level <= 3 ? 'bg-blue-500' : 'bg-green-500'
                                        : 'bg-gray-200'
                                    }`}
                                  />
                                ))}
                              </div>
                              <p className="text-xs text-gray-600">
                                Password strength: {
                                  passwordStrength === 0 ? 'Very Weak' :
                                  passwordStrength === 1 ? 'Weak' :
                                  passwordStrength === 2 ? 'Fair' :
                                  passwordStrength === 3 ? 'Good' : 'Strong'
                                }
                              </p>
                            </div>
                          )}
                        </div>

                        {authType === "register" && (
                          <div className="space-y-2">
                            <label htmlFor="confirmPassword" className="flex items-center space-x-2 text-sm font-medium text-slate-700">
                              <Lock className="w-4 h-4 text-[#1e3a8a]" />
                              <span>Confirm Password</span>
                            </label>
                            <div className="relative">
                              <input
                                id="confirmPassword"
                                name="confirmPassword"
                                type={showConfirmPassword ? "text" : "password"}
                                value={formData.confirmPassword}
                                onChange={handleInputChange}
                                onBlur={handleFieldBlur}
                                required
                                placeholder="Confirm your password"
                                className={`h-12 w-full px-4 pr-12 border rounded-md focus:outline-none focus:ring-2 transition-all ${
                                  fieldErrors.confirmPassword 
                                    ? 'border-red-300 focus:ring-red-400' 
                                    : 'border-slate-300 focus:ring-[#1e3a8a]/40'
                                }`}
                              />
                              <button
                                type="button"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-500 hover:text-slate-700"
                              >
                                {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                              </button>
                            </div>
                            {fieldErrors.confirmPassword && (
                              <p className="text-red-500 text-xs flex items-center">
                                <AlertCircle className="w-3 h-3 mr-1" />
                                {fieldErrors.confirmPassword}
                              </p>
                            )}
                          </div>
                        )}

                        {authType === "login" && (
                          <div className="text-right">
                            <button
                              type="button"
                              onClick={() => setShowForgotPassword(true)}
                              className="text-sm text-[#1e3a8a] hover:underline transition-colors"
                            >
                              Forgot Password?
                            </button>
                          </div>
                        )}
                      </>
                    )}
                    {/* Step 3: Contact */}
{authType === "register" && currentStep === 3 && (
  <div className="space-y-2">
    <label htmlFor="phone" className="flex items-center space-x-2 text-sm font-medium text-slate-700">
      <User className="w-4 h-4 text-[#1e3a8a]" />
      <span>Phone Number</span>
    </label>
    <input
      id="phone"
      name="phone"
      type="tel"
      value={formData.phone}
      onChange={handleInputChange}
      onBlur={handleFieldBlur}
      required
      placeholder="Enter 10-digit phone number"
      maxLength="15" // Allow for formatting characters
      className={`h-12 w-full px-4 border rounded-md focus:outline-none focus:ring-2 transition-all ${
        fieldErrors.phone 
          ? 'border-red-300 focus:ring-red-400' 
          : 'border-slate-300 focus:ring-[#1e3a8a]/40'
      }`}
    />
    {fieldErrors.phone && (
      <p className="text-red-500 text-xs flex items-center">
        <AlertCircle className="w-3 h-3 mr-1" />
        {fieldErrors.phone}
      </p>
    )}
    
    {formData.phone && (
      <p className="text-xs text-gray-500">
        Digits: {formData.phone.replace(/\D/g, '').length}/10
      </p>
    )}
  </div>
)}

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

                    {/* Action Buttons */}
                    <div className="space-y-4">
                      {/* Navigation buttons for multi-step registration */}
                      {authType === "register" && currentStep < 3 && (
                        <div className="flex space-x-3">
                          {currentStep > 1 && (
                            <button
                              type="button"
                              onClick={handlePrevStep}
                              className="flex-1 h-12 border border-slate-300 text-slate-700 rounded-md hover:bg-slate-50 transition-all"
                            >
                              Previous
                            </button>
                          )}
                          <motion.button
                            type="button"
                            onClick={handleNextStep}
                            disabled={!isStepValid() || isLoading}
                            whileHover={{ scale: isStepValid() && !isLoading ? 1.02 : 1 }}
                            whileTap={{ scale: isStepValid() && !isLoading ? 0.98 : 1 }}
                            className={`${currentStep > 1 ? 'flex-1' : 'w-full'} bg-[#1e3a8a] text-white h-12 rounded-md hover:bg-[#1e3a8a]/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center`}
                          >
                            Next
                          </motion.button>
                        </div>
                      )}

                      {/* Previous button for step 3 */}
                      {authType === "register" && currentStep === 3 && (
                        <button
                          type="button"
                          onClick={handlePrevStep}
                          className="w-full h-12 border border-slate-300 text-slate-700 rounded-md hover:bg-slate-50 transition-all mb-3"
                        >
                          Previous
                        </button>
                      )}

                      {/* Submit button */}
                      {(authType === "login" || (authType === "register" && currentStep === 3)) && (
                        <motion.button
                          type="submit"
                          disabled={isLoading}
                          whileHover={{ scale: isLoading ? 1 : 1.02 }}
                          whileTap={{ scale: isLoading ? 1 : 0.98 }}
                          className="w-full bg-[#1e3a8a] hover:bg-[#1e3a8a]/90 text-white h-12 rounded-md transition-all duration-200 hover:shadow-lg hover:shadow-[#1e3a8a]/25 flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isLoading ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                          ) : (
                            <>
                              <span>{authType === "login" ? "Sign In" : "Create Account"}</span>
                              <CheckCircle className="w-5 h-5" />
                            </>
                          )}
                        </motion.button>
                      )}
                    </div>
                  </form>

                  {/* Switch auth type */}
                  <div className="text-center pt-4 border-t border-slate-200">
                    <p className="text-slate-600">
                      {authType === "login"
                        ? "Don't have an account? "
                        : "Already have an account? "}
                      <button
                        type="button"
                        onClick={switchAuthType}
                        className="text-[#1e3a8a] hover:underline transition-colors duration-200"
                      >
                        {authType === "login" ? "Register here" : "Login here"}
                      </button>
                    </p>
                  </div>
                </motion.div>
              </>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}

export default AuthPage;
