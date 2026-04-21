import React from 'react';
import { NavLink } from 'react-router-dom';
import './Sidebar.css';

const links = [
  { to: '/dashboard',          icon: '📊', label: 'Dashboard' },
  { to: '/restaurants',        icon: '🏪', label: 'Restaurants' },
  { to: '/delivery-boys',      icon: '🛵', label: 'Delivery Boys' },
  { to: '/orders',             icon: '📦', label: 'All Orders' },
  { to: '/users',              icon: '👥', label: 'Users' },
  { to: '/send-notification',  icon: '📢', label: 'Send Notification' },
  { to: '/reports',            icon: '📥', label: 'Reports Inbox' },
  { to: '/site-settings',      icon: '⚙️', label: 'Site Settings' },
];

const Sidebar = () => (
  <div className="pj-sidebar">
    {links.map(l => (
      <NavLink key={l.to} to={l.to} className={({ isActive }) => `pj-link${isActive ? ' active' : ''}`}>
        <span>{l.icon}</span>
        <p>{l.label}</p>
      </NavLink>
    ))}
  </div>
);

export default Sidebar;
