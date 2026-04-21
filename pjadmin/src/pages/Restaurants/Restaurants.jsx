import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import './Restaurants.css';

const URL = 'http://localhost:4000';

const statusColor = { pending:'#fffbeb', approved:'#f0fdf4', rejected:'#fef2f2' };
const statusText = { pending:'⏳ Pending', approved:'✅ Approved', rejected:'❌ Rejected' };

const Restaurants = ({ token }) => {
  const [restaurants, setRestaurants] = useState([]);
  const [filter, setFilter] = useState('pending');
  const [loading, setLoading] = useState(true);
  const [rejectModal, setRejectModal] = useState(null);
  const [reason, setReason] = useState('');

  const headers = { Authorization: `Bearer ${token}` };

  const fetchRestaurants = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${URL}/api/pjadmin/restaurants?status=${filter}`, { headers });
      setRestaurants(res.data.restaurants || []);
    } catch { toast.error('Failed to load'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchRestaurants(); }, [filter]);

  const approve = async id => {
    try {
      await axios.put(`${URL}/api/pjadmin/restaurants/${id}/approve`, {}, { headers });
      toast.success('Restaurant approved!');
      fetchRestaurants();
    } catch { toast.error('Failed'); }
  };

  const reject = async () => {
    try {
      await axios.put(`${URL}/api/pjadmin/restaurants/${rejectModal}/reject`, { reason }, { headers });
      toast.success('Restaurant rejected');
      setRejectModal(null);
      setReason('');
      fetchRestaurants();
    } catch { toast.error('Failed'); }
  };

  return (
    <div className="pj-restaurants">
      <h2 className="pj-title">Restaurant Requests</h2>
      <div className="pj-filter-tabs">
        {['pending','approved','rejected'].map(s => (
          <button key={s} className={`pj-tab ${filter === s ? 'active' : ''}`} onClick={() => setFilter(s)}>
            {statusText[s]}
          </button>
        ))}
      </div>

      {loading ? <p className="pj-loading-text">Loading...</p> : restaurants.length === 0 ? (
        <p className="pj-empty">No {filter} restaurants.</p>
      ) : (
        <div className="pj-rest-list">
          {restaurants.map(r => (
            <div key={r._id} className="pj-rest-card">
              <div className="pj-rest-img">
                {r.image ? <img src={`${URL}/images/${r.image}`} alt={r.name} /> : <span>🏪</span>}
              </div>
              <div className="pj-rest-info">
                <p className="pj-rest-name">{r.name}</p>
                <p className="pj-rest-owner">👤 {r.ownerName}</p>
                <p className="pj-rest-detail">📧 {r.email}</p>
                <p className="pj-rest-detail">📞 {r.phone}</p>
                <p className="pj-rest-detail">📍 {r.address}</p>
                <p className="pj-rest-detail">🍽️ {r.cuisineType}</p>
                <p className="pj-rest-detail">📋 License: {r.licenseNumber}</p>
                <div className="pj-rest-badges">
                  <span className="pj-badge" style={{ background: statusColor[r.status] }}>{statusText[r.status]}</span>
                  <span className={`pj-badge ${r.paymentStatus === 'paid' ? 'paid' : 'unpaid'}`}>
                    💳 {r.paymentStatus === 'paid' ? 'Fee Paid' : 'Fee Pending'}
                  </span>
                </div>
                {r.rejectionReason && <p className="pj-reject-reason">Reason: {r.rejectionReason}</p>}
              </div>
              {r.status === 'pending' && (
                <div className="pj-rest-actions">
                  <button className="pj-approve-btn" onClick={() => approve(r._id)}>✅ Approve</button>
                  <button className="pj-reject-btn" onClick={() => setRejectModal(r._id)}>❌ Reject</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Reject Modal */}
      {rejectModal && (
        <div className="pj-modal-overlay">
          <div className="pj-modal">
            <h3>Reject Restaurant</h3>
            <p>Provide a reason for rejection (optional):</p>
            <textarea value={reason} onChange={e => setReason(e.target.value)} placeholder="e.g. Invalid license number" rows={4} />
            <div className="pj-modal-actions">
              <button className="pj-cancel-btn" onClick={() => setRejectModal(null)}>Cancel</button>
              <button className="pj-reject-btn" onClick={reject}>Confirm Reject</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Restaurants;
