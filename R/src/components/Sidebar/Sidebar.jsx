import React from 'react';
import { NavLink } from 'react-router-dom';
import './Sidebar.css';

const links = [
  { to: '/dashboard',  icon: '📊', label: 'Dashboard' },
  { to: '/menu',       icon: '🍕', label: 'Menu Items' },
  { to: '/orders',     icon: '📦', label: 'Orders' },
  { to: '/delivery',   icon: '🛵', label: 'Delivery Boys' },
  { to: '/notifications', icon: '🔔', label: 'Notifications' },
  { to: '/contact',    icon: '📞', label: 'Contact Admin' },
];

const Sidebar = () => (
  <div className="r-sidebar">
    <div className="r-sidebar-options">
      {links.map(l => (
        <NavLink key={l.to} to={l.to} className={({ isActive }) => `r-sidebar-option${isActive ? ' active' : ''}`}>
          <span className="r-sidebar-icon">{l.icon}</span>
          <p>{l.label}</p>
        </NavLink>
      ))}
    </div>
  </div>
);

export default Sidebar;
