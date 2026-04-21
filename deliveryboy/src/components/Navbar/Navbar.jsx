import React from 'react';
import { NavLink } from 'react-router-dom';
import './Navbar.css';

const Navbar = ({ deliveryBoy, onLogout }) => (
  <div className="db-navbar">
    <div className="db-brand">
      <span>🛵</span>
      <div>
        <span className="db-brand-name">JatPra Delivery</span>
        <span className="db-brand-sub">Partner Portal</span>
      </div>
    </div>
    <div className="db-nav-links">
      <NavLink to="/dashboard" className={({ isActive }) => isActive ? 'db-link active' : 'db-link'}>Dashboard</NavLink>
      <NavLink to="/orders" className={({ isActive }) => isActive ? 'db-link active' : 'db-link'}>My Orders</NavLink>
      <NavLink to="/notifications" className={({ isActive }) => isActive ? 'db-link active' : 'db-link'}>Notifications</NavLink>
      <NavLink to="/contact-admin" className={({ isActive }) => isActive ? 'db-link active' : 'db-link'}>Contact Admin</NavLink>
    </div>
    <div className="db-nav-right">
      {deliveryBoy && (
        <NavLink to="/profile" className={({ isActive }) => isActive ? 'db-profile-btn active' : 'db-profile-btn'} title="My Profile">
          👤 {deliveryBoy.name}
        </NavLink>
      )}
      <button className="db-logout" onClick={onLogout}>Logout</button>
    </div>
  </div>
);

export default Navbar;
