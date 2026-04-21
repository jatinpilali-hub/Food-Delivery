import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import axios from 'axios';
import './index.css';

import Navbar from './components/Navbar/Navbar';
import Sidebar from './components/Sidebar/Sidebar';
import Login from './pages/Login/Login';
import Dashboard from './pages/Dashboard/Dashboard';
import Restaurants from './pages/Restaurants/Restaurants';
import DeliveryBoys from './pages/DeliveryBoys/DeliveryBoys';
import AllOrders from './pages/AllOrders/AllOrders';
import SendNotification from './pages/SendNotification/SendNotification';
import Reports from './pages/Reports/Reports';
import Users from './pages/Users/Users';
import SiteSettings from './pages/SiteSettings/SiteSettings';

const App = () => {
  const [token, setToken] = useState(() => {
    const stored = localStorage.getItem('pjadminToken');
    if (!stored) return '';
    try {
      const payload = JSON.parse(atob(stored.split('.')[1]));
      if (payload.exp * 1000 < Date.now()) {
        localStorage.removeItem('pjadminToken');
        return '';
      }
    } catch { localStorage.removeItem('pjadminToken'); return ''; }
    return stored;
  });

  // Global axios interceptor — auto logout on 401/403
  useEffect(() => {
    const interceptor = axios.interceptors.response.use(
      res => res,
      err => {
        if (err.response?.status === 401 || err.response?.status === 403) {
          toast.error('Session expired. Please log in again.');
          setToken('');
          localStorage.removeItem('pjadminToken');
        }
        return Promise.reject(err);
      }
    );
    return () => axios.interceptors.response.eject(interceptor);
  }, []);

  const handleLogin = tok => {
    setToken(tok);
    localStorage.setItem('pjadminToken', tok);
  };

  const handleLogout = () => {
    setToken('');
    localStorage.removeItem('pjadminToken');
  };

  if (!token) return (
    <>
      <Login onLogin={handleLogin} />
      <ToastContainer position="top-right" autoClose={3000} />
    </>
  );

  return (
    <div>
      <Navbar onLogout={handleLogout} />
      <div className="app-content">
        <Sidebar />
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" />} />
          <Route path="/dashboard" element={<Dashboard token={token} />} />
          <Route path="/restaurants" element={<Restaurants token={token} />} />
          <Route path="/delivery-boys" element={<DeliveryBoys token={token} />} />
          <Route path="/orders" element={<AllOrders token={token} />} />
          <Route path="/send-notification" element={<SendNotification token={token} />} />
          <Route path="/reports" element={<Reports token={token} />} />
          <Route path="/users" element={<Users token={token} />} />
          <Route path="/site-settings" element={<SiteSettings token={token} />} />
        </Routes>
      </div>
      <ToastContainer position="top-right" autoClose={3000} />
    </div>
  );
};

export default App;
