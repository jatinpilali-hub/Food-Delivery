import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './Dashboard.css';

const URL = 'http://localhost:4000';

const Dashboard = ({ token }) => {
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`${URL}/api/pjadmin/stats`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => setStats(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [token]);

  const cards = [
    { label: 'Approved Restaurants', value: stats.totalRestaurants || 0, icon: '🏪', color: '#f0fdf4' },
    { label: 'Pending Approvals', value: stats.pendingRestaurants || 0, icon: '⏳', color: '#fffbeb' },
    { label: 'Total Orders', value: stats.totalOrders || 0, icon: '📦', color: '#eff6ff' },
    { label: 'Delivery Issues', value: stats.deliveryIssues || 0, icon: '🚨', color: '#fef2f2' },
    { label: 'Total Users', value: stats.totalUsers || 0, icon: '👥', color: '#faf5ff' },
    { label: 'Pending Delivery Apps', value: stats.pendingDeliveryBoys || 0, icon: '🛵', color: '#fff7ed' },  ];

  if (loading) return <div className="pj-loading">Loading...</div>;

  return (
    <div className="pj-dashboard">
      <h2 className="pj-title">PJ Admin Dashboard</h2>
      <div className="pj-cards">
        {cards.map(c => (
          <div key={c.label} className="pj-card" style={{ background: c.color }}>
            <span className="pj-card-icon">{c.icon}</span>
            <div>
              <p className="pj-card-label">{c.label}</p>
              <p className="pj-card-value">{c.value}</p>
            </div>
          </div>
        ))}
      </div>
      {stats.deliveryIssues > 0 && (
        <div className="pj-alert">
          🚨 <strong>{stats.deliveryIssues}</strong> delivery issue(s) require your attention.
          <a href="/delivery-issues"> View Issues →</a>
        </div>
      )}
      {stats.pendingRestaurants > 0 && (
        <div className="pj-alert pj-alert-yellow">
          ⏳ <strong>{stats.pendingRestaurants}</strong> restaurant(s) awaiting approval.
          <a href="/restaurants"> Review →</a>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
