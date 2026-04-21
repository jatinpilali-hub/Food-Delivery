import React, { useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import './ContactAdmin.css';

const URL = 'http://localhost:4000';

const TYPES = [
  { value: 'general',        label: '🔔 General Query' },
  { value: 'delivery_issue', label: '🚨 Delivery Issue' },
  { value: 'order_update',   label: '📦 Order Problem' },
  { value: 'complaint',      label: '⚠️ Complaint' },
  { value: 'emergency',      label: '🆘 Emergency' },
];

const ContactAdmin = ({ token }) => {
  const [form, setForm] = useState({ title: '', message: '', type: 'general' });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async e => {
    e.preventDefault();
    setSending(true);
    try {
      await axios.post(`${URL}/api/delivery/report-to-admin`, form, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Message sent to PJ Admin!');
      setSent(true);
      setForm({ title: '', message: '', type: 'general' });
      setTimeout(() => setSent(false), 4000);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send');
    } finally { setSending(false); }
  };

  const quickMessages = [
    { label: '🚨 Customer not home', title: 'Customer Not Responding', message: 'I am at the delivery location but the customer is not responding to calls or the door.' },
    { label: '🏍️ Bike breakdown', title: 'Vehicle Breakdown', message: 'My bike has broken down and I am unable to complete the delivery. Please reassign or assist.' },
    { label: '📍 Wrong address', title: 'Incorrect Delivery Address', message: 'The delivery address provided is incorrect or incomplete. I cannot locate the customer.' },
    { label: '⚠️ Safety concern', title: 'Safety Concern', message: 'I am facing a safety concern at the delivery location and need immediate assistance.' },
  ];

  return (
    <div className="db-contact">
      <h2 className="db-page-title">📞 Contact PJ Admin</h2>
      <p className="db-contact-sub">Send a message or report an issue directly to PJ Admin. You will receive a reply in your Notifications.</p>

      <div className="db-contact-layout">
        <div className="db-contact-form-card">
          {/* Quick templates */}
          <p className="db-quick-label">Quick Report Templates</p>
          <div className="db-quick-btns">
            {quickMessages.map(q => (
              <button key={q.label} type="button" className="db-quick-btn"
                onClick={() => setForm(p => ({ ...p, title: q.title, message: q.message }))}>
                {q.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="db-contact-form">
            <div className="db-field">
              <label>Issue Type</label>
              <select value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))}>
                {TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </div>
            <div className="db-field">
              <label>Subject *</label>
              <input value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
                placeholder="Brief subject of your message" required maxLength={100} />
            </div>
            <div className="db-field">
              <label>Message *</label>
              <textarea value={form.message} onChange={e => setForm(p => ({ ...p, message: e.target.value }))}
                placeholder="Describe your issue in detail..." required rows={6} maxLength={500} />
              <span className="db-char-count">{form.message.length}/500</span>
            </div>

            {sent && (
              <div className="db-sent-success">
                ✅ Message sent! PJ Admin will reply in your Notifications.
              </div>
            )}

            <button type="submit" className="db-submit-btn" disabled={sending}>
              {sending ? 'Sending...' : '📤 Send to PJ Admin'}
            </button>
          </form>
        </div>

        {/* Info panel */}
        <div className="db-contact-info-card">
          <h3>📋 When to contact admin?</h3>
          <div className="db-info-list">
            <div className="db-info-item">
              <span>🚨</span>
              <div>
                <p>Customer not responding</p>
                <small>Report if customer doesn't answer after 2+ attempts</small>
              </div>
            </div>
            <div className="db-info-item">
              <span>🏍️</span>
              <div>
                <p>Vehicle breakdown</p>
                <small>Report immediately so order can be reassigned</small>
              </div>
            </div>
            <div className="db-info-item">
              <span>📍</span>
              <div>
                <p>Wrong address</p>
                <small>Report if you cannot locate the delivery address</small>
              </div>
            </div>
            <div className="db-info-item">
              <span>⚠️</span>
              <div>
                <p>Safety concern</p>
                <small>Report any unsafe situation immediately</small>
              </div>
            </div>
            <div className="db-info-item">
              <span>💬</span>
              <div>
                <p>General queries</p>
                <small>Any questions about your account or deliveries</small>
              </div>
            </div>
          </div>
          <div className="db-response-note">
            <span>⏱️</span>
            <p>Admin typically responds within <strong>15–30 minutes</strong>. Check your Notifications tab for replies.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactAdmin;
