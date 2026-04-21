import React from 'react';
import './Navbar.css';

const Navbar = ({ restaurant, onLogout, onShowProfile }) => (
  <div className="r-navbar">
    <div className="r-navbar-brand">
      <span className="r-brand-logo">🍽️</span>
      <div>
        <span className="r-brand-name">JatPra</span>
        <span className="r-brand-sub">Restaurant Portal</span>
      </div>
    </div>
    <div className="r-navbar-right">
      {restaurant && (
        <button className="r-restaurant-name-btn" onClick={onShowProfile} title="View restaurant profile">
          🏪 {restaurant.name}
        </button>
      )}
      <button className="r-logout-btn" onClick={onLogout}>Logout</button>
    </div>
  </div>
);

export default Navbar;
