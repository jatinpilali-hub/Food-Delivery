import React, { useEffect, useState, useRef, useCallback } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import './Orders.css';

const URL = 'http://localhost:4000';
const OTP_TTL = 60; // seconds

const statusInfo = {
  'Pending':     { label: '🆕 New Order',              bg: '#fff7ed', color: '#c2410c' },
  'Processing':  { label: '🆕 New Order',              bg: '#fff7ed', color: '#c2410c' },
  'Preparing':   { label: '👨‍🍳 Preparing Order',        bg: '#eff6ff', color: '#1d4ed8' },
  'Food Ready':  { label: '✅ Food is Ready',           bg: '#f0fdf4', color: '#15803d' },
  'Shipped':     { label: '🤝 Handed to Delivery Boy', bg: '#f5f3ff', color: '#6d28d9' },
  'Out for Delivery': { label: '🛵 Out for Delivery',  bg: '#fefce8', color: '#a16207' },
  'Delivered':   { label: '✅ Delivered',               bg: '#f0fdf4', color: '#15803d' },
  'Cancelled':   { label: '❌ Cancelled',               bg: '#fef2f2', color: '#dc2626' },
  'Cancelled - No Response': { label: '❌ Cancelled',  bg: '#fef2f2', color: '#dc2626' },
};

const isDone = s => ['Delivered','Cancelled','Cancelled - No Response'].includes(s);

// ── OTP Modal with countdown ──
const OtpModal = ({ orderId, initialOtp, token, onClose, onRefresh }) => {
  const [otp, setOtp]         = useState(initialOtp);
  const [seconds, setSeconds] = useState(OTP_TTL);
  const [regen, setRegen]     = useState(false);
  const timerRef              = useRef(null);

  const regenerate = useCallback(async () => {
    setRegen(true);
    try {
      const res = await axios.post(`${URL}/api/orders/${orderId}/generate-otp`, {},
        { headers: { Authorization: `Bearer ${token}` } });
      setOtp(res.data.otp);
      setSeconds(OTP_TTL);
      onRefresh();
    } catch { toast.error('Failed to regenerate OTP'); }
    finally { setRegen(false); }
  }, [orderId, token, onRefresh]);

  // Countdown tick
  useEffect(() => {
    timerRef.current = setInterval(() => {
      setSeconds(s => {
        if (s <= 1) {
          // Auto-regenerate when timer hits 0
          regenerate();
          return OTP_TTL;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [regenerate]);

  const pct = (seconds / OTP_TTL) * 100;
  const isUrgent = seconds <= 15;

  return (
    <div className="r-otp-overlay" onClick={onClose}>
      <div className="r-otp-modal" onClick={e => e.stopPropagation()}>
        <div className="r-otp-icon">🔑</div>
        <h3>Handover OTP</h3>
        <p>Share this OTP with the delivery boy. Auto-refreshes every 60 seconds.</p>

        {/* OTP digits */}
        <div className="r-otp-code">
          {otp.split('').map((d, i) => (
            <span key={i} className="r-otp-digit">{d}</span>
          ))}
        </div>

        {/* Countdown ring */}
        <div className="r-otp-timer-wrap">
          <svg className="r-otp-ring" viewBox="0 0 44 44">
            <circle cx="22" cy="22" r="18" fill="none" stroke="#f0f0f0" strokeWidth="4" />
            <circle cx="22" cy="22" r="18" fill="none"
              stroke={isUrgent ? '#ef4444' : 'tomato'}
              strokeWidth="4"
              strokeDasharray={`${2 * Math.PI * 18}`}
              strokeDashoffset={`${2 * Math.PI * 18 * (1 - pct / 100)}`}
              strokeLinecap="round"
              style={{ transition: 'stroke-dashoffset 1s linear, stroke 0.3s' }}
              transform="rotate(-90 22 22)"
            />
            <text x="22" y="27" textAnchor="middle"
              fontSize="11" fontWeight="700"
              fill={isUrgent ? '#ef4444' : 'tomato'}>
              {seconds}s
            </text>
          </svg>
          <p className={`r-otp-countdown ${isUrgent ? 'urgent' : ''}`}>
            {isUrgent ? '⚠️ Regenerating soon...' : 'Regenerates in ' + seconds + 's'}
          </p>
        </div>

        <div className="r-otp-actions">
          <button className="r-otp-regen-btn" onClick={regenerate} disabled={regen}>
            {regen ? 'Regenerating...' : '🔄 Regenerate Now'}
          </button>
          <button className="r-submit-btn" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
};

// ── Main Orders component ──
const Orders = ({ token }) => {
  const [orders, setOrders]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [otpModal, setOtpModal] = useState(null); // { orderId, otp }

  const fetchOrders = useCallback(async () => {
    try {
      const res = await axios.get(`${URL}/api/orders/restaurant-orders`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setOrders(res.data.orders || []);
    } catch { toast.error('Failed to load orders'); }
    finally { setLoading(false); }
  }, [token]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const updateStatus = async (id, status) => {
    try {
      await axios.put(`${URL}/api/orders/${id}/status`, { status }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success(`Marked as: ${status}`);
      fetchOrders();
    } catch { toast.error('Update failed'); }
  };

  const generateOtp = async (id) => {
    try {
      const res = await axios.post(`${URL}/api/orders/${id}/generate-otp`, {},
        { headers: { Authorization: `Bearer ${token}` } });
      setOtpModal({ orderId: id, otp: res.data.otp });
      fetchOrders();
    } catch { toast.error('Failed to generate OTP'); }
  };

  if (loading) return <div className="r-loading">Loading orders...</div>;

  const active    = orders.filter(o => !isDone(o.status));
  const completed = orders.filter(o => isDone(o.status));

  const OrderCard = ({ o }) => {
    const info        = statusInfo[o.status] || { label: o.status, bg: '#f5f5f5', color: '#555' };
    const isNew       = ['Pending', 'Processing'].includes(o.status);
    const isPreparing = o.status === 'Preparing';
    const isReady     = o.status === 'Food Ready';

    return (
      <div className="r-order-card">
        <div className="r-order-header">
          <div>
            <p className="r-order-id">#{o._id?.slice(-8)}</p>
            <p className="r-order-customer">{o.customerName}</p>
            <p className="r-order-email">{o.customerEmail}</p>
            <p className="r-order-address">📍 {o.address}</p>
          </div>
          <div className="r-order-meta">
            <p className="r-order-date">{new Date(o.createdAt).toLocaleDateString()}</p>
            <p className="r-order-total">₹{o.totalPrice}</p>
          </div>
        </div>

        <div className="r-order-items">
          {o.items?.map((item, i) => (
            <span key={i} className="r-item-tag">{item.name} × {item.quantity}</span>
          ))}
        </div>

        {/* Progress stepper */}
        <div className="r-stepper">
          <div className={`r-step ${!isNew ? 'done' : 'active'}`}>
            <span className="r-step-dot">1</span>
            <span className="r-step-label">Preparing Order</span>
          </div>
          <div className="r-step-line" />
          <div className={`r-step ${isReady ? 'active' : !isNew && !isPreparing ? 'done' : ''}`}>
            <span className="r-step-dot">2</span>
            <span className="r-step-label">Food is Ready</span>
          </div>
          <div className="r-step-line" />
          <div className={`r-step ${['Shipped','Out for Delivery','Delivered'].includes(o.status) ? 'done' : ''}`}>
            <span className="r-step-dot">3</span>
            <span className="r-step-label">Handover to Delivery Boy</span>
          </div>
        </div>

        <div className="r-order-footer">
          <span className="r-status-badge" style={{ background: info.bg, color: info.color }}>
            {info.label}
          </span>
          <div className="r-order-actions">
            {isNew && (
              <button className="r-action-btn preparing"
                onClick={() => updateStatus(o._id, 'Preparing')}>
                👨‍🍳 Preparing Order
              </button>
            )}
            {isPreparing && (
              <button className="r-action-btn ready"
                onClick={() => updateStatus(o._id, 'Food Ready')}>
                ✅ Food is Ready
              </button>
            )}
            {isReady && (
              <button className="r-action-btn handover"
                onClick={() => generateOtp(o._id)}>
                🤝 Handover to Delivery Boy
              </button>
            )}
            {o.status === 'Shipped' && o.handoverOtp && (
              <button className="r-action-btn otp-show"
                onClick={() => setOtpModal({ orderId: o._id, otp: o.handoverOtp })}>
                🔑 Show OTP
              </button>
            )}
            {isDone(o.status) && (
              <span className="r-done-badge">
                {o.status === 'Delivered' ? '✅ Delivered' : '❌ Cancelled'}
              </span>
            )}
            {['Shipped','Out for Delivery'].includes(o.status) && !o.handoverOtp && (
              <span className="r-handed-badge">🛵 With Delivery Boy</span>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="r-orders">
      <h2 className="r-page-title">Orders</h2>
      {orders.length === 0 ? <p className="r-empty">No orders yet.</p> : (
        <>
          {active.length > 0 && (
            <div className="r-orders-section">
              <p className="r-section-label">🔥 Active Orders ({active.length})</p>
              <div className="r-orders-list">
                {active.map(o => <OrderCard key={o._id} o={o} />)}
              </div>
            </div>
          )}
          {completed.length > 0 && (
            <div className="r-orders-section">
              <p className="r-section-label">📋 Completed ({completed.length})</p>
              <div className="r-orders-list">
                {completed.map(o => <OrderCard key={o._id} o={o} />)}
              </div>
            </div>
          )}
        </>
      )}

      {otpModal && (
        <OtpModal
          orderId={otpModal.orderId}
          initialOtp={otpModal.otp}
          token={token}
          onClose={() => setOtpModal(null)}
          onRefresh={fetchOrders}
        />
      )}
    </div>
  );
};

export default Orders;
