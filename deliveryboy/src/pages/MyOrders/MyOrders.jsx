import { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import './MyOrders.css';

const URL = 'http://localhost:4000';

const STATUS = {
  Pending:              { label: 'Pending',           color: '#c2410c', bg: '#fff7ed' },
  Processing:           { label: 'Preparing',          color: '#1d4ed8', bg: '#eff6ff' },
  Preparing:            { label: 'Preparing',          color: '#1d4ed8', bg: '#eff6ff' },
  'Food Ready':         { label: 'Food Ready',         color: '#15803d', bg: '#f0fdf4' },
  Shipped:              { label: 'Awaiting Pickup',    color: '#6d28d9', bg: '#f5f3ff' },
  'Out for Delivery':   { label: 'Out for Delivery',   color: '#a16207', bg: '#fefce8' },
  Delivered:            { label: 'Delivered',          color: '#15803d', bg: '#f0fdf4' },
  Cancelled:            { label: 'Cancelled',          color: '#dc2626', bg: '#fef2f2' },
  'Cancelled - No Response': { label: 'Cancelled',    color: '#dc2626', bg: '#fef2f2' },
};

const CANCELLABLE = ['Pending','Processing','Preparing','Food Ready','Shipped','Out for Delivery'];

export default function MyOrders({ token }) {
  const [orders, setOrders]             = useState([]);
  const [loading, setLoading]           = useState(true);
  const [showCancelled, setShowCancelled] = useState(false);
  const [cancelModal, setCancelModal]   = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling]     = useState(false);
  const [otpModal, setOtpModal]         = useState(null);
  const [otpInput, setOtpInput]         = useState('');
  const [verifying, setVerifying]       = useState(false);

  const h = { Authorization: `Bearer ${token}` };

  const load = async () => {
    try {
      const r = await axios.get(`${URL}/api/delivery/orders`, { headers: h });
      setOrders(r.data.orders || []);
    } catch { toast.error('Failed to load'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const setStatus = async (id, status) => {
    try {
      await axios.put(`${URL}/api/delivery/orders/${id}/status`, { status }, { headers: h });
      toast.success(`Marked: ${status}`); load();
    } catch { toast.error('Failed'); }
  };

  const verifyOtp = async () => {
    if (otpInput.length !== 4) return toast.error('Enter 4-digit OTP');
    setVerifying(true);
    try {
      await axios.post(`${URL}/api/orders/${otpModal}/verify-otp`, { otp: otpInput }, { headers: h });
      toast.success('OTP verified!');
      setOtpModal(null); setOtpInput(''); load();
    } catch (e) { toast.error(e.response?.data?.message || 'Invalid OTP'); }
    finally { setVerifying(false); }
  };

  const reportNoResponse = async id => {
    try {
      await axios.post(`${URL}/api/delivery/orders/${id}/no-response`, {}, { headers: h });
      toast.success('Reported to admin'); load();
    } catch { toast.error('Failed'); }
  };

  const doCancel = async () => {
    setCancelling(true);
    try {
      await axios.post(`${URL}/api/delivery/orders/${cancelModal}/cancel`, { reason: cancelReason }, { headers: h });
      toast.success('Order cancelled');
      setCancelModal(null); setCancelReason(''); load();
    } catch (e) { toast.error(e.response?.data?.message || 'Failed'); }
    finally { setCancelling(false); }
  };

  if (loading) return (
    <div className="mo-loading"><div className="mo-spinner" /><p>Loading orders...</p></div>
  );

  const visible = showCancelled ? orders
    : orders.filter(o => !['Cancelled','Cancelled - No Response'].includes(o.status));
  const cancelledCount = orders.filter(o => ['Cancelled','Cancelled - No Response'].includes(o.status)).length;

  return (
    <div className="mo-page">

      <div className="mo-header">
        <div>
          <h1 className="mo-title">My Assigned Orders</h1>
          <p className="mo-sub">{visible.length} active order{visible.length !== 1 ? 's' : ''}</p>
        </div>
        <div className="mo-header-btns">
          <button className="mo-btn-ghost" onClick={load}>↻ Refresh</button>
          {cancelledCount > 0 && (
            <button className={`mo-btn-ghost ${showCancelled ? 'active' : ''}`}
              onClick={() => setShowCancelled(p => !p)}>
              {showCancelled ? 'Hide Cancelled' : `Cancelled (${cancelledCount})`}
            </button>
          )}
        </div>
      </div>

      {visible.length === 0 && (
        <div className="mo-empty">
          <span>📦</span>
          <h3>No orders assigned</h3>
          <p>Go Online on the Dashboard to receive orders.</p>
        </div>
      )}

      <div className="mo-list">
        {visible.map(o => {
          const s = STATUS[o.status] || { label: o.status, color: '#555', bg: '#f5f5f5' };
          return (
            <div key={o._id} className="mo-card">

              <div className="mo-card-top">
                <div className="mo-card-top-left">
                  <span className="mo-order-id">#{o._id?.slice(-8)}</span>
                  <span className="mo-status" style={{ color: s.color, background: s.bg }}>{s.label}</span>
                </div>
                <div className="mo-card-top-right">
                  <span className="mo-price">₹{o.totalPrice}</span>
                  <span className="mo-date">{new Date(o.createdAt).toLocaleDateString()}</span>
                </div>
              </div>

              <div className="mo-card-body">
                <div className="mo-col">
                  <span className="mo-col-label">Customer</span>
                  <p className="mo-col-name">{o.customerName}</p>
                  <p className="mo-col-detail">📞 {o.phone || 'N/A'}</p>
                  <p className="mo-col-detail">📍 {o.address}</p>
                </div>
                <div className="mo-col-divider" />
                <div className="mo-col">
                  <span className="mo-col-label">Pickup From</span>
                  {o.restaurantId ? (
                    <>
                      <p className="mo-col-name">🏪 {o.restaurantId.name}</p>
                      {o.restaurantId.phone && <p className="mo-col-detail">📞 {o.restaurantId.phone}</p>}
                      {o.restaurantId.address && <p className="mo-col-detail">📍 {o.restaurantId.address}</p>}
                    </>
                  ) : <p className="mo-col-detail">—</p>}
                </div>
              </div>

              <div className="mo-items">
                {o.items?.map((item, i) => (
                  <span key={i} className="mo-item">{item.name} ×{item.quantity}</span>
                ))}
              </div>

              {/* Google Maps navigation buttons */}
              <div className="mo-map-btns">
                {o.restaurantId?.address && (
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(o.restaurantId.address)}`}
                    target="_blank" rel="noreferrer"
                    className="mo-map-btn mo-map-btn-pickup"
                  >
                    🗺️ Navigate to Restaurant
                  </a>
                )}
                {o.address && (
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(o.address)}`}
                    target="_blank" rel="noreferrer"
                    className="mo-map-btn mo-map-btn-deliver"
                  >
                    📍 Navigate to Customer
                  </a>
                )}
                {o.restaurantId?.address && o.address && (
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(o.restaurantId.address)}&destination=${encodeURIComponent(o.address)}`}
                    target="_blank" rel="noreferrer"
                    className="mo-map-btn mo-map-btn-route"
                  >
                    🛵 Full Route (Restaurant → Customer)
                  </a>
                )}
              </div>

              <div className="mo-actions">
                <div className="mo-actions-left">
                  {o.status === 'Shipped' && (
                    <button className="mo-btn mo-btn-otp"
                      onClick={() => { setOtpModal(o._id); setOtpInput(''); }}>
                      🔑 Enter OTP to Pickup
                    </button>
                  )}
                  {o.status === 'Out for Delivery' && (
                    <>
                      <button className="mo-btn mo-btn-deliver" onClick={() => setStatus(o._id, 'Delivered')}>
                        ✅ Mark Delivered
                      </button>
                      {!o.customerNotResponding
                        ? <button className="mo-btn mo-btn-warn" onClick={() => reportNoResponse(o._id)}>📵 Not Responding</button>
                        : <span className="mo-tag mo-tag-warn">🚨 Reported</span>
                      }
                    </>
                  )}
                  {o.status === 'Delivered' && <span className="mo-tag mo-tag-done">✅ Completed</span>}
                  {['Cancelled','Cancelled - No Response'].includes(o.status) && <span className="mo-tag mo-tag-cancel">❌ Cancelled</span>}
                </div>
                {CANCELLABLE.includes(o.status) && (
                  <button className="mo-btn-cancel" onClick={() => { setCancelModal(o._id); setCancelReason(''); }}>
                    Cancel
                  </button>
                )}
              </div>

            </div>
          );
        })}
      </div>

      {otpModal && (
        <div className="mo-overlay" onClick={() => setOtpModal(null)}>
          <div className="mo-modal" onClick={e => e.stopPropagation()}>
            <span className="mo-modal-icon">🔑</span>
            <h2>Enter Handover OTP</h2>
            <p>Ask the restaurant for the 4-digit OTP to confirm pickup.</p>
            <input className="mo-otp-input" type="text" inputMode="numeric"
              maxLength={4} value={otpInput} placeholder="0 0 0 0"
              onChange={e => setOtpInput(e.target.value.replace(/\D/g,'').slice(0,4))} />
            <div className="mo-modal-btns">
              <button className="mo-modal-btn mo-modal-btn-ghost" onClick={() => setOtpModal(null)}>Cancel</button>
              <button className="mo-modal-btn mo-modal-btn-primary" onClick={verifyOtp} disabled={verifying}>
                {verifying ? 'Verifying…' : '✅ Verify & Pickup'}
              </button>
            </div>
          </div>
        </div>
      )}

      {cancelModal && (
        <div className="mo-overlay" onClick={() => setCancelModal(null)}>
          <div className="mo-modal" onClick={e => e.stopPropagation()}>
            <span className="mo-modal-icon">⚠️</span>
            <h2>Cancel Order?</h2>
            <p>The customer will be notified. This cannot be undone.</p>
            <textarea className="mo-modal-textarea" rows={3}
              value={cancelReason} onChange={e => setCancelReason(e.target.value)}
              placeholder="Reason (optional)" />
            <div className="mo-modal-btns">
              <button className="mo-modal-btn mo-modal-btn-ghost" onClick={() => setCancelModal(null)}>Go Back</button>
              <button className="mo-modal-btn mo-modal-btn-danger" onClick={doCancel} disabled={cancelling}>
                {cancelling ? 'Cancelling…' : 'Confirm Cancel'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

