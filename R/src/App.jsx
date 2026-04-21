import React, { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './index.css';

import Navbar from './components/Navbar/Navbar';
import Sidebar from './components/Sidebar/Sidebar';
import Register from './pages/Register/Register';
import Login from './pages/Login/Login';
import Dashboard from './pages/Dashboard/Dashboard';
import Menu from './pages/Menu/Menu';
import Orders from './pages/Orders/Orders';
import DeliveryContact from './pages/DeliveryContact/DeliveryContact';
import Notifications from './pages/Notifications/Notifications';
import PaymentSuccess from './pages/PaymentSuccess/PaymentSuccess';
import PaymentCancel from './pages/PaymentCancel/PaymentCancel';
import ContactAdmin from './pages/ContactAdmin/ContactAdmin';
import RestaurantProfile from './components/RestaurantProfile/RestaurantProfile';

const App = () => {
  const [token, setToken] = useState(localStorage.getItem('restaurantToken') || '');
  const [restaurant, setRestaurant] = useState(
    JSON.parse(localStorage.getItem('restaurantData') || 'null')
  );
  const [showProfile, setShowProfile] = useState(false);

  const handleLogin = (tok, data) => {
    setToken(tok);
    setRestaurant(data);
    localStorage.setItem('restaurantToken', tok);
    localStorage.setItem('restaurantData', JSON.stringify(data));
  };

  const handleLogout = () => {
    setToken('');
    setRestaurant(null);
    localStorage.removeItem('restaurantToken');
    localStorage.removeItem('restaurantData');
  };

  if (!token) {
    return (
      <>
        <Routes>
          <Route path="/register" element={<Register />} />
          <Route path="/payment-success" element={<PaymentSuccess />} />
          <Route path="/payment-cancel" element={<PaymentCancel />} />
          <Route path="*" element={<Login onLogin={handleLogin} />} />
        </Routes>
        <ToastContainer position="top-right" autoClose={3000} />
      </>
    );
  }

  return (
    <div>
      <Navbar restaurant={restaurant} onLogout={handleLogout} onShowProfile={() => setShowProfile(true)} />
      <div className="app-content">
        <Sidebar />
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" />} />
          <Route path="/dashboard" element={<Dashboard token={token} />} />
          <Route path="/menu" element={<Menu token={token} restaurant={restaurant} />} />
          <Route path="/orders" element={<Orders token={token} restaurant={restaurant} />} />
          <Route path="/delivery" element={<DeliveryContact token={token} restaurant={restaurant} />} />
          <Route path="/notifications" element={<Notifications token={token} />} />
          <Route path="/contact" element={<ContactAdmin token={token} />} />
          <Route path="/payment-success" element={<PaymentSuccess />} />
          <Route path="/payment-cancel" element={<PaymentCancel />} />
        </Routes>
      </div>
      {showProfile && (
        <RestaurantProfile token={token} onClose={() => setShowProfile(false)} />
      )}
      <ToastContainer position="top-right" autoClose={3000} />
    </div>
  );
};

export default App;
