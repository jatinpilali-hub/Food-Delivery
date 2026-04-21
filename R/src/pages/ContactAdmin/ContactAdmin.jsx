import React, { useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import './ContactAdmin.css';

const URL = 'http://localhost:4000';

const TYPES = [
  { value: 'general',        label: '🔔 General Query' },
  { value: 'order_update',   label: '📦 Order Problem' },
  { value: 'complaint',      label: '⚠️ Complaint' },
  { value: 'delivery_issue', label: '🚨 Delivery Issue' },
  { value: 'payment',        label: '💳 Payment Issue' },
];

const QUICK = [
  { label: '📦 Order not picked', title: 'Order Not Picked Up', message: 'The delivery boy has not arrived to pick up the order even though it has been ready for a long time. Please assign or reassign a delivery boy.' },
  { label: '💳 Payment issue',    title: 'Payment Not Received', message: 'We have not received payment for a completed order. Please check and resolve the payment status.' },
  { label: '🛵 Wrong delivery',   title: 'Wrong Delivery Boy Assigned', message: 'The assigned delivery boy is not from our area. Please reassign a delivery boy who covers our location.' },
  { label: '⚠️ Menu update',      title: 'Menu Update Request', message: 'We need assistance updating our menu items. Some items are unavailable and need to be removed or updated.' },
];

const ContactAdmin = ({ token }) => {
  const [form, setForm]     = useState({ title: '', message: '', type: 'general' });
  const [sending, setSending] = useState(false);
  const [sent, setSent]     = useState(false);

  const handleSubmit = async e => {
    e.preventDefault();
    setSending(true);
    try {
      await axios.post(`${URL}/api/restaurants/report-to-admin`, form, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Message sent to PJ Admin!');
      setSent(true);
      setForm({ title: '', message: '', type: 'general' });
      setTimeout(() => setSent(false), 5000);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send');
    } finally { setSending(false); }
  };

  return (
    <div className="rca-page">
      <h2 className="r-page-title">📞 Contact PJ Admin</h2>
      <p className="rca-sub">Send a message or report an issue to PJ Admin. You will receive a reply in your Notifications tab.</p>

      <div className="rca-layout">
        {/* Form card */}
        <div className="rca-form-card">
          <p className="rca-quick-label">Quick Templates</p>
          <div className="rca-quick-btns">
            {QUICK.map(q => (
              <button key={q.label} type="button" className="rca-quick-btn"
                onClick={() => setForm(p => ({ ...p, title: q.title, message: q.message }))}>
                {q.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="rca-form">
            <div className="r-field">
              <label>Issue Type</label>
              <select value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))}>
                {TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </div>

            <div className="r-field">
              <label>Subject *</label>
              <input
                value={form.title}
                onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
                placeholder="Brief subject of your message"
                required maxLength={100}
              />
            </div>

            <div className="r-field">
              <label>Message *</label>
              <textarea
                value={form.message}
                onChange={e => setForm(p => ({ ...p, message: e.target.value }))}
                placeholder="Describe your issue in detail..."
                required rows={6} maxLength={500}
              />
              <span className="rca-char">{form.message.length}/500</span>
            </div>

            {/* Live preview */}
            {(form.title || form.message) && (
              <div className="rca-preview">
                <p className="rca-preview-label">Preview</p>
                <div className="rca-preview-card">
                  <span>{TYPES.find(t => t.value === form.type)?.label.split(' ')[0] || '🔔'}</span>
                  <div>
                    <p className="rca-preview-title">{form.title || 'Subject...'}</p>
                    <p className="rca-preview-msg">{form.message || 'Message...'}</p>
                  </div>
                </div>
              </div>
            )}

            {sent && (
              <div className="rca-success">
                ✅ Message sent! PJ Admin will reply in your Notifications.
              </div>
            )}

            <button type="submit" className="r-submit-btn" disabled={sending}>
              {sending ? 'Sending...' : '📤 Send to PJ Admin'}
            </button>
          </form>
        </div>

        {/* Info card */}
        <div className="rca-info-card">
          <h3>📋 When to contact admin?</h3>
          <div className="rca-info-list">
            {[
              { icon:'📦', title:'Order not picked up', desc:'Delivery boy hasn\'t arrived to collect the order' },
              { icon:'💳', title:'Payment issues',      desc:'Payment not received or incorrect amount' },
              { icon:'🛵', title:'Wrong delivery boy',  desc:'Assigned delivery boy is outside your area' },
              { icon:'⚠️', title:'Complaints',          desc:'Issues with platform policies or operations' },
              { icon:'💬', title:'General queries',     desc:'Any questions about your account or listings' },
            ].map(item => (
              <div key={item.title} className="rca-info-item">
                <span>{item.icon}</span>
                <div>
                  <p>{item.title}</p>
                  <small>{item.desc}</small>
                </div>
              </div>
            ))}
          </div>
          <div className="rca-response-note">
            <span>⏱️</span>
            <p>Admin typically responds within <strong>15–30 minutes</strong>. Check your <strong>Notifications</strong> tab for replies.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactAdmin;
