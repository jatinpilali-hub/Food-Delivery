import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import './DeliveryIssues.css';

const URL = 'http://localhost:4000';

const DeliveryIssues = ({ token }) => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [now, setNow] = useState(Date.now());

  const headers = { Authorization: `Bearer ${token}` };

  const fetchIssues = useCallback(async () => {
    try {
      const res = await axios.get(`${URL}/api/pjadmin/delivery-issues`, { headers });
      setOrders(res.data.orders || []);
    } catch { toast.error('Failed to load delivery issues'); }
    finally { setLoading(false); }
  }, [token]);

  useEffect(() => {
    fetchIssues();
    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchIssues, 30000);
    // Update countdown every minute
    const tick = setInterval(() => setNow(Date.now()), 60000);
    return () => { clearInterval(interval); clearInterval(tick); };
  }, [fetchIssues]);

  const notifyCustomer = async id => {
    try {
      await axios.post(`${URL}/api/pjadmin/orders/${id}/notify-customer`, {}, { headers });
      toast.success('✅ Notification sent! Auto-cancel scheduled in 1 hour.');
      fetchIssues();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send notification');
    }
  };

  const cancelOrder = async id => {
    if (!window.confirm('Cancel this order due to no response?')) return;
    try {
      await axios.post(`${URL}/api/pjadmin/orders/${id}/cancel-no-response`, {}, { headers });
      toast.success('Order cancelled');
      fetchIssues();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  const getTimeLeft = autoCancelAt => {
    if (!autoCancelAt) return null;
    const mins = Math.max(0, Math.round((new Date(autoCancelAt) - now) / 60000));
    return mins;
  };

  if (loading) return <div className="pj-loading">Loading delivery issues...</div>;

  return (
    <div className="pj-issues">
      <div className="pj-issues-header">
        <div>
          <h2 className="pj-title">🚨 Delivery Issues</h2>
          <p className="pj-subtitle">
            Orders where the delivery boy reported the customer is not responding.
            Page auto-refreshes every 30 seconds.
          </p>
        </div>
        <div className="pj-issues-count">
          <span>{orders.length}</span>
          <p>Active Issues</p>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="pj-no-issues">
          <span>✅</span>
          <p>No delivery issues at the moment.</p>
          <small>Issues appear here when a delivery boy marks "Customer Not Responding"</small>
        </div>
      ) : (
        <div className="pj-issues-list">
          {orders.map(o => {
            const timeLeft = getTimeLeft(o.autoCancelAt);
            const isUrgent = timeLeft !== null && timeLeft < 15;
            const notifSent = !!o.noResponseNotificationSentAt;

            return (
              <div key={o._id} className={`pj-issue-card ${isUrgent ? 'urgent' : ''}`}>
                {/* Urgency banner */}
                {isUrgent && (
                  <div className="pj-urgent-banner">
                    🆘 URGENT — Auto-cancels in {timeLeft} minute{timeLeft !== 1 ? 's' : ''}!
                  </div>
                )}

                <div className="pj-issue-body">
                  {/* Left: order + customer info */}
                  <div className="pj-issue-left">
                    <p className="pj-issue-id">Order #{o._id?.slice(-8)}</p>

                    <div className="pj-issue-section">
                      <p className="pj-issue-section-label">👤 Customer</p>
                      <p className="pj-issue-value">{o.customerName}</p>
                      <p className="pj-issue-sub">{o.customerEmail}</p>
                      {o.phone && <p className="pj-issue-sub">📞 {o.phone}</p>}
                      <p className="pj-issue-sub">📍 {o.address}</p>
                    </div>

                    <div className="pj-issue-section">
                      <p className="pj-issue-section-label">🛵 Delivery Boy</p>
                      {o.deliveryBoyId ? (
                        <>
                          <p className="pj-issue-value">{o.deliveryBoyId.name}</p>
                          <p className="pj-issue-sub">📞 {o.deliveryBoyId.phone}</p>
                        </>
                      ) : (
                        <p className="pj-issue-sub">Not assigned</p>
                      )}
                    </div>

                    {o.restaurantId && (
                      <div className="pj-issue-section">
                        <p className="pj-issue-section-label">🏪 Restaurant</p>
                        <p className="pj-issue-value">{o.restaurantId.name}</p>
                      </div>
                    )}
                  </div>

                  {/* Right: timing + amount */}
                  <div className="pj-issue-right">
                    <p className="pj-issue-total">₹{o.totalPrice}</p>

                    <div className="pj-issue-timing">
                      <div className="pj-timing-row">
                        <span>🕐 Reported</span>
                        <span>{o.noResponseReportedAt
                          ? new Date(o.noResponseReportedAt).toLocaleString()
                          : 'N/A'}</span>
                      </div>

                      {notifSent && (
                        <div className="pj-timing-row">
                          <span>📲 Notified</span>
                          <span>{new Date(o.noResponseNotificationSentAt).toLocaleString()}</span>
                        </div>
                      )}

                      {timeLeft !== null && (
                        <div className={`pj-countdown ${isUrgent ? 'urgent' : ''}`}>
                          ⏱ Auto-cancel in <strong>{timeLeft} min</strong>
                        </div>
                      )}
                    </div>

                    {/* Order items */}
                    <div className="pj-issue-items">
                      {o.items?.map((item, i) => (
                        <span key={i} className="pj-issue-item-tag">
                          {item.name} ×{item.quantity}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="pj-issue-actions">
                  {!notifSent ? (
                    <button className="pj-notify-btn" onClick={() => notifyCustomer(o._id)}>
                      📲 Send Notification to Customer
                    </button>
                  ) : (
                    <div className="pj-notified-info">
                      <span className="pj-notified-badge">✅ Customer Notified</span>
                      <small>Waiting for response. Auto-cancels at {o.autoCancelAt ? new Date(o.autoCancelAt).toLocaleTimeString() : 'N/A'}</small>
                    </div>
                  )}
                  <button className="pj-cancel-issue-btn" onClick={() => cancelOrder(o._id)}>
                    ❌ Cancel Order Now
                  </button>
                  <button className="pj-refresh-btn" onClick={fetchIssues}>
                    🔄 Refresh
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default DeliveryIssues;
