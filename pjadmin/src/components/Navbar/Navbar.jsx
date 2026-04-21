import React from 'react';
import './Navbar.css';

const Navbar = ({ onLogout }) => (
  <div className="pj-navbar">
    <div className="pj-brand">
      <span className="pj-logo">👑</span>
      <div>
        <span className="pj-name">PJ Admin</span>
        <span className="pj-sub">JatPra Control Panel</span>
      </div>
    </div>
    <button className="pj-logout" onClick={onLogout}>Logout</button>
  </div>
);

export default Navbar;
