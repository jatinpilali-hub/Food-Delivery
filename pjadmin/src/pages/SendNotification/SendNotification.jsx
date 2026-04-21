import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import './SendNotification.css';

const URL = 'http://localhost:4000';

const TYPES = [
  { value: 'general',       label: '🔔 General' },
  { value: 'order_update',  label: '📦 Order Update' },
  { value: 'delivery_issue',label: '🚨 Delivery Issue' },
  { value: 'approval',      label: '✅ Approval' },
  { value: 'rejection',     label: '❌ Rejection' },
  { value: 'payment',       label: '💳 Payment' },
];

const SendNotification = ({ token }) => {
  const headers = { Authorization: `Bearer ${token}` };

  const [restaurants, setRestaurants] = useState([]);
  const [deliveryBoys, setDeliveryBoys] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState([]);   // history of sent notifications this session

  // Form state
  const [recipientType, setRecipientType] = useState('restaurant');
  const [recipientId, setRecipientId]     = useState('');
  const [broadcastAll, setBroadcastAll]   = useState(false);
  const [title, setTitle]                 = useState('');
  const [message, setMessage]             = useState('');
  const [type, setType]                   = useState('general');

  useEffect(() => {
    axios.get(`${URL}/api/pjadmin/recipients`, { headers })
      .then(r => {
        setRestaurants(r.data.restaurants || []);
        setDeliveryBoys(r.data.deliveryBoys || []);
        setUsers(r.data.users || []);
      })
      .catch(() => toast.error('Failed to load recipients'))
      .finally(() => setLoading(false));
  }, []);

  const currentList = recipientType === 'restaurant' ? restaurants
    : recipientType === 'deliveryBoy' ? deliveryBoys
    : users;

  const handleSend = async e => {
    e.preventDefault();
    if (!broadcastAll && !recipientId) {
      toast.error('Please select a recipient or enable Broadcast All');
      return;
    }
    setSending(true);
    try {
      if (broadcastAll) {
        // Send to every recipient of the selected type
        await Promise.all(
          currentList.map(r =>
            axios.post(`${URL}/api/pjadmin/send-notification`, {
              recipientType,
              recipientId: r._id,
              title, message, type
            }, { headers })
          )
        );
        toast.success(`Notification sent to all ${
          recipientType === 'restaurant' ? 'restaurants'
          : recipientType === 'deliveryBoy' ? 'delivery boys'
          : 'customers'
        } (${currentList.length})`);
        setSent(prev => [{
          to: `All ${
            recipientType === 'restaurant' ? 'Restaurants'
            : recipientType === 'deliveryBoy' ? 'Delivery Boys'
            : 'Customers'
          } (${currentList.length})`,
          title, message, type, time: new Date()
        }, ...prev]);
      } else {
        await axios.post(`${URL}/api/pjadmin/send-notification`, {
          recipientType, recipientId, title, message, type
        }, { headers });
        const name = currentList.find(r => r._id === recipientId)?.name || recipientId;
        toast.success(`Notification sent to ${name}`);
        setSent(prev => [{
          to: name, title, message, type, time: new Date()
        }, ...prev]);
      }
      // Reset form
      setTitle(''); setMessage(''); setRecipientId('');
      setBroadcastAll(false); setType('general');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send');
    } finally { setSending(false); }
  };

  const quickMessages = [
    { label: '⚠️ Maintenance', title: 'Scheduled Maintenance', message: 'The platform will be under maintenance from 2:00 AM to 4:00 AM tonight. Please plan accordingly.' },
    { label: '🎉 Promotion', title: 'Special Promotion Active!', message: 'A new promotional campaign is live on the platform. Make sure your menu is up to date to attract more customers.' },
    { label: '📋 Policy Update', title: 'Policy Update', message: 'We have updated our terms and conditions. Please review the latest policies on our platform.' },
    { label: '🚀 New Feature', title: 'New Feature Available', message: 'We have launched a new feature on the platform. Log in to explore the latest improvements.' },
  ];

  if (loading) return <div className="pj-loading">Loading recipients...</div>;

  return (
    <div className="pj-send-notif">
      <h2 className="pj-title">📢 Send Notification</h2>

      <div className="pj-notif-layout">
        {/* ── Compose Form ── */}
        <div className="pj-compose-card">
          <h3>Compose Message</h3>

          {/* Quick message templates */}
          <div className="pj-quick-label">Quick Templates</div>
          <div className="pj-quick-btns">
            {quickMessages.map(q => (
              <button key={q.label} className="pj-quick-btn"
                onClick={() => { setTitle(q.title); setMessage(q.message); }}>
                {q.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSend} className="pj-notif-form">
            {/* Recipient type toggle */}
            <div className="pj-field">
              <label>Send To</label>
              <div className="pj-type-toggle">
                <button type="button"
                  className={`pj-toggle-btn ${recipientType === 'restaurant' ? 'active' : ''}`}
                  onClick={() => { setRecipientType('restaurant'); setRecipientId(''); setBroadcastAll(false); }}>
                  🏪 Restaurants
                </button>
                <button type="button"
                  className={`pj-toggle-btn ${recipientType === 'deliveryBoy' ? 'active' : ''}`}
                  onClick={() => { setRecipientType('deliveryBoy'); setRecipientId(''); setBroadcastAll(false); }}>
                  🛵 Delivery Boys
                </button>
                <button type="button"
                  className={`pj-toggle-btn ${recipientType === 'user' ? 'active' : ''}`}
                  onClick={() => { setRecipientType('user'); setRecipientId(''); setBroadcastAll(false); }}>
                  👤 Customers
                </button>
              </div>
            </div>

            {/* Broadcast toggle */}
            <div className="pj-broadcast-row">
              <label className="pj-checkbox-label">
                <input type="checkbox" checked={broadcastAll}
                  onChange={e => { setBroadcastAll(e.target.checked); setRecipientId(''); }} />
                <span>📣 Broadcast to ALL {
                  recipientType === 'restaurant' ? `restaurants (${restaurants.length})`
                  : recipientType === 'deliveryBoy' ? `delivery boys (${deliveryBoys.length})`
                  : `customers (${users.length})`
                }</span>
              </label>
            </div>

            {/* Individual recipient select */}
            {!broadcastAll && (
              <div className="pj-field">
                <label>Select Recipient *</label>
                <select value={recipientId} onChange={e => setRecipientId(e.target.value)} required={!broadcastAll}>
                  <option value="">-- Choose {
                    recipientType === 'restaurant' ? 'a restaurant'
                    : recipientType === 'deliveryBoy' ? 'a delivery boy'
                    : 'a customer'
                  } --</option>
                  {currentList.map(r => (
                    <option key={r._id} value={r._id}>{r.name} ({r.email})</option>
                  ))}
                </select>
                {currentList.length === 0 && (
                  <span className="pj-field-hint">No {
                    recipientType === 'restaurant' ? 'approved restaurants'
                    : recipientType === 'deliveryBoy' ? 'approved delivery boys'
                    : 'registered customers'
                  } found.</span>
                )}
              </div>
            )}

            {/* Notification type */}
            <div className="pj-field">
              <label>Notification Type</label>
              <select value={type} onChange={e => setType(e.target.value)}>
                {TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </div>

            {/* Title */}
            <div className="pj-field">
              <label>Title *</label>
              <input value={title} onChange={e => setTitle(e.target.value)}
                placeholder="Notification title" required maxLength={100} />
              <span className="pj-char-count">{title.length}/100</span>
            </div>

            {/* Message */}
            <div className="pj-field">
              <label>Message *</label>
              <textarea value={message} onChange={e => setMessage(e.target.value)}
                placeholder="Write your message here..." required rows={5} maxLength={500} />
              <span className="pj-char-count">{message.length}/500</span>
            </div>

            {/* Preview */}
            {(title || message) && (
              <div className="pj-preview">
                <p className="pj-preview-label">Preview</p>
                <div className="pj-preview-card">
                  <span className="pj-preview-icon">{TYPES.find(t => t.value === type)?.label.split(' ')[0] || '🔔'}</span>
                  <div>
                    <p className="pj-preview-title">{title || 'Title...'}</p>
                    <p className="pj-preview-msg">{message || 'Message...'}</p>
                  </div>
                </div>
              </div>
            )}

            <button type="submit" className="pj-send-btn" disabled={sending}>
              {sending ? 'Sending...' : `📤 Send${broadcastAll ? ` to All (${currentList.length})` : ''}`}
            </button>
          </form>
        </div>

        {/* ── Sent History ── */}
        <div className="pj-sent-card">
          <h3>Sent This Session ({sent.length})</h3>
          {sent.length === 0 ? (
            <div className="pj-sent-empty">
              <span>📭</span>
              <p>No notifications sent yet.</p>
            </div>
          ) : (
            <div className="pj-sent-list">
              {sent.map((s, i) => (
                <div key={i} className="pj-sent-row">
                  <div className="pj-sent-icon">
                    {TYPES.find(t => t.value === s.type)?.label.split(' ')[0] || '🔔'}
                  </div>
                  <div className="pj-sent-info">
                    <p className="pj-sent-title">{s.title}</p>
                    <p className="pj-sent-to">→ {s.to}</p>
                    <p className="pj-sent-msg">{s.message.slice(0, 60)}{s.message.length > 60 ? '...' : ''}</p>
                    <p className="pj-sent-time">{s.time.toLocaleTimeString()}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SendNotification;
