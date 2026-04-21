import React, { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './index.css';

import Register from './pages/Register/Register';
import Login from './pages/Login/Login';
import Dashboard from './pages/Dashboard/Dashboard';
import MyOrders from './pages/MyOrders/MyOrders';
import Notifications from './pages/Notifications/Notifications';
import ContactAdmin from './pages/ContactAdmin/ContactAdmin';
import Profile from './pages/Profile/Profile';
import Navbar from './components/Navbar/Navbar';

const App = () => {
  const [token, setToken] = useState(localStorage.getItem('dbToken') || '');
  const [deliveryBoy, setDeliveryBoy] = useState(
    JSON.parse(localStorage.getItem('dbData') || 'null')
  );

  const handleLogin = (tok, data) => {
    setToken(tok); setDeliveryBoy(data);
    localStorage.setItem('dbToken', tok);
    localStorage.setItem('dbData', JSON.stringify(data));
  };

  const handleLogout = () => {
    setToken(''); setDeliveryBoy(null);
    localStorage.removeItem('dbToken');
    localStorage.removeItem('dbData');
  };

  if (!token) return (
    <>
      <Routes>
        <Route path="/register" element={<Register />} />
        <Route path="*" element={<Login onLogin={handleLogin} />} />
      </Routes>
      <ToastContainer position="top-right" autoClose={3000} />
    </>
  );

  return (
    <>
      <Navbar deliveryBoy={deliveryBoy} onLogout={handleLogout} />
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" />} />
        <Route path="/dashboard" element={<Dashboard token={token} deliveryBoy={deliveryBoy} setDeliveryBoy={setDeliveryBoy} />} />
        <Route path="/orders" element={<MyOrders token={token} />} />
        <Route path="/notifications" element={<Notifications token={token} />} />
        <Route path="/contact-admin" element={<ContactAdmin token={token} />} />
        <Route path="/profile" element={<Profile token={token} />} />
      </Routes>
      <ToastContainer position="top-right" autoClose={3000} />
    </>
  );
};

export default App;
