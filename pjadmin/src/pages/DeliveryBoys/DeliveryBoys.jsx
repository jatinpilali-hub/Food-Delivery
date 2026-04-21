import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import './DeliveryBoys.css';

const URL = 'http://localhost:4000';

const statusColor  = { pending:'#fffbeb', approved:'#f0fdf4', rejected:'#fef2f2' };
const statusLabel  = { pending:'⏳ Pending', approved:'✅ Approved', rejected:'❌ Rejected' };
const orderStatusColor = {
  Delivered:'#f0fdf4', Cancelled:'#fef2f2',
  'Cancelled - No Response':'#fef2f2', 'Out for Delivery':'#fefce8',
  Processing:'#eff6ff', Pending:'#fff7ed'
};

const DeliveryBoys = ({ token }) => {
  const [tab, setTab]               = useState('pending');   // pending | active | all
  const [boys, setBoys]             = useState([]);
  const [loading, setLoading]       = useState(true);
  const [rejectModal, setRejectModal] = useState(null);
  const [reason, setReason]         = useState('');
  const [historyModal, setHistoryModal] = useState(null);   // { boy, orders }
  const [historyLoading, setHistoryLoading] = useState(false);

  const headers = { Authorization: `Bearer ${token}` };

  /* ── fetch boys based on tab ── */
  const fetchBoys = async () => {
    setLoading(true);
    try {
      let url = `${URL}/api/pjadmin/delivery-boys`;
      if (tab === 'pending') url += '?status=pending';
      else if (tab === 'active') url += '?status=approved';
      const res = await axios.get(url, { headers: { Authorization: `Bearer ${token}` } });
      setBoys(res.data.deliveryBoys || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load');
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchBoys(); }, [tab]);

  /* ── approve ── */
  const approve = async id => {
    try {
      await axios.put(`${URL}/api/pjadmin/delivery-boys/${id}/approve`, {},
        { headers: { Authorization: `Bearer ${token}` } });
      toast.success('Delivery boy approved!');
      fetchBoys();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Approval failed');
    }
  };

  /* ── reject ── */
  const reject = async () => {
    try {
      await axios.put(`${URL}/api/pjadmin/delivery-boys/${rejectModal}/reject`,
        { reason },
        { headers: { Authorization: `Bearer ${token}` } });
      toast.success('Application rejected');
      setRejectModal(null); setReason('');
      fetchBoys();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Rejection failed');
    }
  };

  /* ── delete ── */
  const deleteBoy = async (id, name) => {
    if (!window.confirm(`Remove ${name} permanently?`)) return;
    try {
      await axios.delete(`${URL}/api/pjadmin/delivery-boys/${id}`,
        { headers: { Authorization: `Bearer ${token}` } });
      toast.success(`${name} removed`);
      fetchBoys();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  /* ── view history ── */
  const viewHistory = async boy => {
    setHistoryModal({ boy, orders: [] });
    setHistoryLoading(true);
    try {
      const res = await axios.get(`${URL}/api/pjadmin/delivery-boys/${boy._id}/history`,
        { headers: { Authorization: `Bearer ${token}` } });
      setHistoryModal({ boy, orders: res.data.orders || [] });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load history');
    } finally { setHistoryLoading(false); }
  };

  /* ── render a single delivery boy card ── */
  const BoyCard = ({ b }) => (    <div className="pj-db-card">
      <div className="pj-db-avatar">{b.name[0]}</div>

      <div className="pj-db-info">
        <p className="pj-db-name">{b.name}</p>
        <div className="pj-db-details">
          <span>🎂 {b.age} yrs</span>
          <span>📞 {b.phone}</span>
          <span>📧 {b.email}</span>
          <span>📋 {b.licenseNumber}</span>
          <span>🏍️ {b.bikeModel} — {b.bikeNumber}</span>
          {b.bikeCC && <span>⚙️ {b.bikeCC}</span>}
          <span>📍 <strong>{b.workingArea}</strong></span>
          <span>🎯 {b.totalDeliveries} deliveries</span>
          <span>📅 Joined {new Date(b.createdAt).toLocaleDateString()}</span>
        </div>

        <div className="pj-db-badges">
          <span className="pj-badge" style={{ background: statusColor[b.status] }}>
            {statusLabel[b.status]}
          </span>
          {b.status === 'approved' && (
            <span className={`pj-badge ${b.isAvailable ? 'avail' : 'busy'}`}>
              {b.isAvailable ? '🟢 Online' : '🔴 Offline'}
            </span>
          )}
        </div>

        {b.rejectionReason && (
          <p className="pj-reject-reason">Reason: {b.rejectionReason}</p>
        )}
      </div>

      <div className="pj-db-actions">
        {b.status === 'pending' && (
          <>
            <button className="pj-approve-btn" onClick={() => approve(b._id)}>✅ Approve</button>
            <button className="pj-reject-btn"  onClick={() => setRejectModal(b._id)}>❌ Reject</button>
          </>
        )}
        <button className="pj-history-btn" onClick={() => viewHistory(b)}>📋 History</button>
        <button className="pj-delete-btn"  onClick={() => deleteBoy(b._id, b.name)}>🗑️ Delete</button>
      </div>
    </div>
  );

  return (
    <div className="pj-delivery-boys">
      <h2 className="pj-title">Delivery Boys</h2>

      {/* Tabs */}
      <div className="pj-filter-tabs">
        {[
          { key:'pending', label:'⏳ Pending' },
          { key:'active',  label:'🟢 Active / Approved' },
          { key:'all',     label:'📋 All' },
        ].map(t => (
          <button key={t.key} className={`pj-tab ${tab === t.key ? 'active' : ''}`}
            onClick={() => setTab(t.key)}>
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="pj-empty">Loading...</p>
      ) : boys.length === 0 ? (
        <p className="pj-empty">No delivery boys in this category.</p>
      ) : (
        <div className="pj-db-list">
          {boys.map(b => <BoyCard key={b._id} b={b} />)}
        </div>
      )}

      {/* ── Reject Modal ── */}
      {rejectModal && (
        <div className="pj-modal-overlay">
          <div className="pj-modal">
            <h3>Reject Application</h3>
            <p>Provide a reason (optional):</p>
            <textarea value={reason} onChange={e => setReason(e.target.value)}
              placeholder="e.g. Invalid license number" rows={3} />
            <div className="pj-modal-actions">
              <button className="pj-cancel-btn" onClick={() => setRejectModal(null)}>Cancel</button>
              <button className="pj-reject-btn" onClick={reject}>Confirm Reject</button>
            </div>
          </div>
        </div>
      )}

      {/* ── History Modal ── */}
      {historyModal && (
        <div className="pj-modal-overlay" onClick={() => setHistoryModal(null)}>
          <div className="pj-history-modal" onClick={e => e.stopPropagation()}>
            <div className="pj-history-header">
              <div>
                <h3>📋 Delivery History</h3>
                <p>{historyModal.boy.name} — {historyModal.boy.workingArea}</p>
              </div>
              <button className="pj-close-btn" onClick={() => setHistoryModal(null)}>✕</button>
            </div>

            {historyLoading ? (
              <p className="pj-history-loading">Loading history...</p>
            ) : historyModal.orders.length === 0 ? (
              <div className="pj-history-empty">
                <span>📦</span>
                <p>No deliveries yet.</p>
              </div>
            ) : (
              <>
                <div className="pj-history-stats">
                  <div className="pj-hstat">
                    <p>{historyModal.orders.length}</p>
                    <span>Total Assigned</span>
                  </div>
                  <div className="pj-hstat">
                    <p>{historyModal.orders.filter(o => o.status === 'Delivered').length}</p>
                    <span>Delivered</span>
                  </div>
                  <div className="pj-hstat">
                    <p>{historyModal.orders.filter(o => o.status?.includes('Cancelled')).length}</p>
                    <span>Cancelled</span>
                  </div>
                  <div className="pj-hstat">
                    <p>₹{historyModal.orders.filter(o => o.status === 'Delivered').reduce((s, o) => s + (o.totalPrice || 0), 0)}</p>
                    <span>Revenue Delivered</span>
                  </div>
                </div>

                <div className="pj-history-list">
                  {historyModal.orders.map(o => (
                    <div key={o._id} className="pj-history-row">
                      <div className="pj-history-row-left">
                        <p className="pj-history-id">#{o._id?.slice(-8)}</p>
                        <p className="pj-history-customer">{o.customerName}</p>
                        <p className="pj-history-addr">📍 {o.address}</p>
                        {o.restaurantId && <p className="pj-history-rest">🏪 {o.restaurantId.name}</p>}
                      </div>
                      <div className="pj-history-row-right">
                        <p className="pj-history-total">₹{o.totalPrice}</p>
                        <span className="pj-history-status"
                          style={{ background: orderStatusColor[o.status] || '#f5f5f5' }}>
                          {o.status}
                        </span>
                        <p className="pj-history-date">{new Date(o.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default DeliveryBoys;
