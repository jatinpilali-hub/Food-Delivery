import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './Dashboard.css';

const URL = 'http://localhost:4000';

const Dashboard = ({ token }) => {
  const [stats, setStats] = useState({ totalOrders: 0, pendingOrders: 0, revenue: 0, avgRating: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await axios.get(`${URL}/api/orders/restaurant-stats`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setStats(res.data);
      } catch { /* use defaults */ }
      finally { setLoading(false); }
    };
    fetchStats();
  }, [token]);

  const cards = [
    { label: 'Total Orders', value: stats.totalOrders, icon: '📦', color: '#fff0ed' },
    { label: 'Pending Orders', value: stats.pendingOrders, icon: '⏳', color: '#fffbeb' },
    { label: 'Total Revenue', value: `₹${stats.revenue?.toFixed(2) || '0.00'}`, icon: '💰', color: '#f0fdf4' },
    { label: 'Avg Rating', value: `${stats.avgRating ? Number(stats.avgRating).toFixed(1) : '0.0'} ⭐`, icon: '⭐', color: '#faf5ff' },
  ];

  if (loading) return <div className="r-dash-loading">Loading dashboard...</div>;

  return (
    <div className="r-dashboard">
      <h2 className="r-page-title">Dashboard</h2>
      <div className="r-dash-cards">
        {cards.map(c => (
          <div key={c.label} className="r-dash-card" style={{ background: c.color }}>
            <span className="r-dash-icon">{c.icon}</span>
            <div>
              <p className="r-dash-label">{c.label}</p>
              <p className="r-dash-value">{c.value}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="r-dash-info">
        <div className="r-info-card">
          <h3>📋 Quick Guide</h3>
          <ul>
            <li>Go to <strong>Menu Items</strong> to add/edit your food items</li>
            <li>Go to <strong>Orders</strong> to manage incoming orders</li>
            <li>Go to <strong>Delivery Boys</strong> to contact assigned delivery personnel</li>
            <li>Check <strong>Notifications</strong> for updates from PJ Admin</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
