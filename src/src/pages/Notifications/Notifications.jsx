import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { StoreContext } from '../../context/StoreContext';
import { useNavigate } from 'react-router-dom';
import './Notifications.css';

const typeIcon = {
  order_update: '📦', delivery_issue: '🚨', no_response: '🔔',
  cancellation: '❌', approval: '✅', payment: '💳', general: '🔔'
};

const Notifications = () => {
  const { token, url } = useContext(StoreContext);
  const navigate = useNavigate();
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNotes = async () => {
    try {
      const res = await axios.get(`${url}/api/notifications/mine`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setNotes(res.data.notifications || []);
    } catch (err) {
      toast.error('Failed to load notifications');
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchNotes(); }, []);

  const markRead = async id => {
    try {
      await axios.put(`${url}/api/notifications/${id}/read`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setNotes(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
    } catch { /* silent */ }
  };

  const respondToDelivery = async orderId => {
    try {
      await axios.post(`${url}/api/notifications/respond`, { orderId }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Response recorded! Your delivery will continue.');
      fetchNotes();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to respond');
    }
  };

  const unread = notes.filter(n => !n.isRead).length;

  if (loading) return (
    <div className="notif-page">
      <div className="notif-loading">Loading notifications...</div>
    </div>
  );

  return (
    <div className="notif-page">
      <div className="notif-header">
        <div>
          <h2>🔔 Notifications</h2>
          {unread > 0 && <span className="notif-unread-count">{unread} unread</span>}
        </div>
        {unread > 0 && (
          <button className="notif-mark-all" onClick={async () => {
            await Promise.all(notes.filter(n => !n.isRead).map(n => markRead(n._id)));
          }}>
            ✅ Mark all read
          </button>
        )}
      </div>

      {notes.length === 0 ? (
        <div className="notif-empty">
          <span>🔔</span>
          <p>No notifications yet.</p>
          <small>Order updates, delivery alerts, and messages will appear here.</small>
        </div>
      ) : (
        <div className="notif-list">
          {notes.map(n => (
            <div
              key={n._id}
              className={`notif-card ${!n.isRead ? 'unread' : ''} ${n.type === 'no_response' ? 'alert' : ''}`}
              onClick={() => !n.isRead && markRead(n._id)}
            >
              <span className="notif-icon">{typeIcon[n.type] || '🔔'}</span>
              <div className="notif-body">
                <p className="notif-title">{n.title}</p>
                <p className="notif-msg">{n.message}</p>
                <p className="notif-time">{new Date(n.createdAt).toLocaleString()}</p>

                {/* Special action for no-response notifications */}
                {n.type === 'no_response' && n.orderId && !n.cancelled && (
                  <div className="notif-action-row">
                    <button
                      className="notif-respond-btn"
                      onClick={e => { e.stopPropagation(); respondToDelivery(n.orderId); }}
                    >
                      ✅ I'm Here — Continue Delivery
                    </button>
                    <button
                      className="notif-orders-btn"
                      onClick={e => { e.stopPropagation(); navigate('/myorders'); }}
                    >
                      View Order
                    </button>
                  </div>
                )}
              </div>
              {!n.isRead && <span className="notif-dot" />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Notifications;
