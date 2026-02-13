import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useNavigate,
  Link,
  useLocation,
} from "react-router-dom";

import AuthPage from "./components/Auth";
import Booking from "./components/Booking";
import { LandingPage } from "./components/LandingPage";
import Payment from "./components/Payment";
import Bill from "./components/Bill";
import ParkingPassPage from './components/ParkingPassPage';
import ValetParking from "./components/ValetParking";
import MyBookings from './components/MyBookings';
import AdminLayout from './admin/layouts/AdminLayout';
import AdminLogin from './admin/pages/AdminLogin';
import AdminDashboard from './admin/components/AdminDashboard';
import BookingList from './admin/components/BookingList'; 
import UserList from './admin/components/UserList';
import LocationList from './admin/components/LocationList'; 
import QuickParkingManagement from './admin/components/QuickParkingManagement'; // Your new component


function App() {
  return (
    <Router>
      <div className="relative min-h-screen">
        <Routes>
          <Route path="/" element={<LandingPageWrapper />} />
          <Route path="/auth" element={<AuthPageWrapper />} />
          <Route path="/booking" element={<Booking />} />
          <Route path="/payment" element={<Payment />} />
          <Route path="/bill" element={<Bill />} />
          <Route path="/parking-pass" element={<ParkingPassPage />} />
          <Route path="/valet" element={<ValetParking />} />
          <Route path="/my-bookings" element={<MyBookings />} />

          {/*  Admin Routes - FIXED */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="bookings" element={<BookingList />} />
            <Route path="users" element={<UserList />} /> 
            <Route path="locations" element={<LocationList />} />
                    <Route path="slots" element={<QuickParkingManagement />} />
          </Route>
        </Routes>


      </div>
    </Router>
  );
}



function AuthPageWrapper() {
  const navigate = useNavigate();
  return <AuthPage onBackToLanding={() => navigate("/")} />;
}

function LandingPageWrapper() {
  const navigate = useNavigate();
  return (
    <LandingPage
      onNavigateToAuth={(type) => {
        localStorage.setItem("authType", type);
        navigate("/auth");
      }}
    />
  );
}

export default App;
