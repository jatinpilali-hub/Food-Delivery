import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import './Dashboard.css';

const URL = 'http://localhost:4000';

const Dashboard = ({ token, deliveryBoy, setDeliveryBoy }) => {
  const [profile, setProfile] = useState(null);
  const [toggling, setToggling] = useState(false);

  useEffect(() => {
    axios.get(`${URL}/api/delivery/me`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => setProfile(r.data.deliveryBoy))
      .catch(() => {});
  }, [token]);

  const toggleAvailability = async () => {
    setToggling(true);
    try {
      const newVal = !profile.isAvailable;
      await axios.put(`${URL}/api/delivery/availability`, { isAvailable: newVal }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProfile(p => ({ ...p, isAvailable: newVal }));
      setDeliveryBoy(p => ({ ...p, isAvailable: newVal }));
      localStorage.setItem('dbData', JSON.stringify({ ...deliveryBoy, isAvailable: newVal }));
      toast.success(newVal ? 'You are now available for deliveries' : 'You are now offline');
    } catch { toast.error('Failed to update status'); }
    finally { setToggling(false); }
  };

  if (!profile) return <div className="db-loading">Loading...</div>;

  return (
    <div className="db-dashboard">
      {/* Profile card */}
      <div className="db-profile-card">
        <div className="db-avatar-wrap">
          {profile.profileImage
            ? <img src={`${URL}/images/${profile.profileImage}`} alt={profile.name} className="db-avatar-photo" />
            : <div className="db-avatar">{profile.name[0]}</div>
          }
        </div>
        <div className="db-profile-info">
          <h2>{profile.name}</h2>
          <p>📞 {profile.phone}</p>
          <p>📍 Working Area: <strong>{profile.workingArea}</strong></p>
          <p>🏍️ {profile.bikeModel} — {profile.bikeNumber}</p>
          <p>📋 License: {profile.licenseNumber}</p>
        </div>
        <div className="db-profile-right">
          <div className={`db-status-pill ${profile.isAvailable ? 'online' : 'offline'}`}>
            {profile.isAvailable ? '🟢 Online' : '🔴 Offline'}
          </div>
          <p className="db-deliveries">🎯 {profile.totalDeliveries} deliveries</p>
        </div>
      </div>

      {/* Stats */}
      <div className="db-stats">
        <div className="db-stat-card" style={{ background: '#f0fdf4' }}>
          <span>🎯</span>
          <p className="db-stat-val">{profile.totalDeliveries}</p>
          <p className="db-stat-label">Total Deliveries</p>
        </div>
        <div className="db-stat-card" style={{ background: profile.isAvailable ? '#f0fdf4' : '#fef2f2' }}>
          <span>{profile.isAvailable ? '🟢' : '🔴'}</span>
          <p className="db-stat-val">{profile.isAvailable ? 'Online' : 'Offline'}</p>
          <p className="db-stat-label">Current Status</p>
        </div>
        <div className="db-stat-card" style={{ background: '#eff6ff' }}>
          <span>📍</span>
          <p className="db-stat-val">{profile.workingArea}</p>
          <p className="db-stat-label">Working Area</p>
        </div>
      </div>

      {/* Toggle availability */}
      <div className="db-toggle-section">
        <div className="db-toggle-info">
          <h3>{profile.isAvailable ? 'You are available for deliveries' : 'You are currently offline'}</h3>
          <p>{profile.isAvailable
            ? 'New orders will be auto-assigned to you based on your working area.'
            : 'Toggle online to start receiving delivery assignments.'}</p>
        </div>
        <button
          className={`db-toggle-btn ${profile.isAvailable ? 'go-offline' : 'go-online'}`}
          onClick={toggleAvailability}
          disabled={toggling}
        >
          {toggling ? 'Updating...' : profile.isAvailable ? '🔴 Go Offline' : '🟢 Go Online'}
        </button>
      </div>

      {/* Guide */}
      <div className="db-guide">
        <h3>📋 How it works</h3>
        <div className="db-guide-steps">
          <div className="db-step"><span>1</span><p>Go Online to receive orders</p></div>
          <div className="db-step"><span>2</span><p>Orders near <strong>{profile.workingArea}</strong> are auto-assigned to you</p></div>
          <div className="db-step"><span>3</span><p>Pick up from restaurant and deliver to customer</p></div>
          <div className="db-step"><span>4</span><p>Mark order as Delivered when done</p></div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
