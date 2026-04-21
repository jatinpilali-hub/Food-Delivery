import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import './Reports.css';

const URL = 'http://localhost:4000';

const typeIcon = {
  general:'🔔', delivery_issue:'🚨', order_update:'📦',
  complaint:'⚠️', emergency:'🆘', no_response:'🔔',
  cancellation:'❌', approval:'✅', payment:'💳'
};

const TABS = [
  { key: 'all',         label: '📋 All',           color: '#635bff' },
  { key: 'user',        label: '👤 Users',          color: '#2563eb' },
  { key: 'restaurant',  label: '🏪 Restaurants',    color: 'tomato'  },
  { key: 'deliveryBoy', label: '🛵 Delivery Boys',  color: '#059669' },
];

const Reports = ({ token }) => {
  const [tab, setTab]           = useState('all');
  const [allData, setAllData]   = useState([]);   // full merged list
  const [loading, setLoading]   = useState(true);
  const [replyModal, setReplyModal] = useState(null);
  const [reply, setReply]       = useState('');
  const [replying, setReplying] = useState(false);

  const headers = { Authorization: `Bearer ${token}` };

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${URL}/api/pjadmin/reports`, { headers });
      setAllData(res.data.reports || []);
    } catch { toast.error('Failed to load reports'); }
    finally { setLoading(false); }
  }, [token]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  // Filter by tab
  const filtered = tab === 'all'
    ? allData
    : allData.filter(r => r.fromType === tab);

  // Counts per tab
  const counts = {
    all:         allData.filter(r => !r.isRead).length,
    user:        allData.filter(r => r.fromType === 'user'        && !r.isRead).length,
    restaurant:  allData.filter(r => r.fromType === 'restaurant'  && !r.isRead).length,
    deliveryBoy: allData.filter(r => r.fromType === 'deliveryBoy' && !r.isRead).length,
  };

  const markRead = async (id, source) => {
    try {
      if (source === 'report') {
        await axios.put(`${URL}/api/pjadmin/reports/${id}/read`, {}, { headers });
      } else {
        await axios.put(`${URL}/api/notifications/${id}/read`, {}, { headers });
      }
      setAllData(prev => prev.map(r => r._id === id ? { ...r, isRead: true } : r));
    } catch { /* silent */ }
  };

  const sendReply = async () => {
    if (!reply.trim()) return toast.error('Reply cannot be empty');
    setReplying(true);
    try {
      await axios.put(`${URL}/api/pjadmin/reports/${replyModal._id}/reply`,
        { reply }, { headers });
      toast.success('Reply sent!');
      setReplyModal(null); setReply('');
      fetchAll();
    } catch { toast.error('Failed to send reply'); }
    finally { setReplying(false); }
  };

  const fromColor = type =>
    type === 'deliveryBoy' ? '#059669'
    : type === 'restaurant' ? 'tomato'
    : '#2563eb';

  const fromBg = type =>
    type === 'deliveryBoy' ? '#f0fdf4'
    : type === 'restaurant' ? '#fff0ed'
    : '#eff6ff';

  return (
    <div className="pj-reports">
      {/* Header */}
      <div className="pj-reports-top">
        <h2 className="pj-title">📥 Reports Inbox</h2>
        <div className="pj-reports-summary">
          {TABS.slice(1).map(t => (
            <div key={t.key} className="pj-summary-pill" style={{ borderColor: t.color }}>
              <span style={{ color: t.color }}>{t.label}</span>
              <strong style={{ color: t.color }}>{allData.filter(r => r.fromType === t.key).length}</strong>
            </div>
          ))}
        </div>
      </div>

      {/* Section tabs */}
      <div className="pj-section-tabs">
        {TABS.map(t => (
          <button
            key={t.key}
            className={`pj-section-tab ${tab === t.key ? 'active' : ''}`}
            style={tab === t.key ? { borderColor: t.color, color: t.color, background: `${t.color}12` } : {}}
            onClick={() => setTab(t.key)}
          >
            {t.label}
            {counts[t.key] > 0 && (
              <span className="pj-tab-badge" style={{ background: t.color }}>
                {counts[t.key]}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Content */}
      {loading ? (
        <p className="pj-empty">Loading...</p>
      ) : filtered.length === 0 ? (
        <div className="pj-reports-empty">
          <span>📭</span>
          <p>No messages in this section.</p>
        </div>
      ) : (
        <div className="pj-reports-list">
          {filtered.map(r => (
            <div
              key={r._id}
              className={`pj-report-card ${!r.isRead ? 'unread' : ''}`}
              onClick={() => !r.isRead && markRead(r._id, r._source)}
            >
              {/* Source badge strip */}
              <div className="pj-report-strip" style={{ background: fromBg(r.fromType) }}>
                <span className="pj-from-badge"
                  style={{ color: fromColor(r.fromType), background: fromBg(r.fromType) }}>
                  {r.fromType === 'deliveryBoy' ? '🛵' : r.fromType === 'restaurant' ? '🏪' : '👤'}
                  {' '}{r.fromName}
                </span>
                {r.fromPhone && <span className="pj-report-phone">📞 {r.fromPhone}</span>}
                {r.fromArea  && <span className="pj-report-area">📍 {r.fromArea}</span>}
              </div>

              <div className="pj-report-main">
                <div className="pj-report-icon">{typeIcon[r.type] || '🔔'}</div>
                <div className="pj-report-body">
                  <div className="pj-report-head-row">
                    <p className="pj-report-title">{r.title}</p>
                    <div className="pj-report-meta-right">
                      <p className="pj-report-time">{new Date(r.createdAt).toLocaleString()}</p>
                      {!r.isRead && <span className="pj-new-dot" />}
                    </div>
                  </div>

                  <p className="pj-report-msg">{r.message}</p>

                  {r.adminReply && (
                    <div className="pj-admin-reply">
                      <span>📩 Your reply:</span>
                      <p>{r.adminReply}</p>
                    </div>
                  )}

                  {/* Only show reply button for AdminReports (not user notifications) */}
                  {r._source === 'report' && (
                    <div className="pj-report-actions">
                      <button className="pj-reply-btn"
                        onClick={e => { e.stopPropagation(); setReplyModal(r); setReply(r.adminReply || ''); }}>
                        {r.adminReply ? '✏️ Edit Reply' : '📩 Reply'}
                      </button>
                      {!r.isRead && (
                        <button className="pj-read-btn"
                          onClick={e => { e.stopPropagation(); markRead(r._id, r._source); }}>
                          ✅ Mark Read
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Reply Modal */}
      {replyModal && (
        <div className="pj-modal-overlay" onClick={() => setReplyModal(null)}>
          <div className="pj-modal" onClick={e => e.stopPropagation()}>
            <h3>📩 Reply to {replyModal.fromName}</h3>
            <div className="pj-reply-context">
              <p className="pj-reply-subject">Re: {replyModal.title}</p>
              <p className="pj-reply-original">"{replyModal.message}"</p>
            </div>
            <textarea value={reply} onChange={e => setReply(e.target.value)}
              placeholder="Type your reply..." rows={5} maxLength={500} />
            <span className="pj-char-count">{reply.length}/500</span>
            <div className="pj-modal-actions">
              <button className="pj-cancel-btn" onClick={() => setReplyModal(null)}>Cancel</button>
              <button className="pj-send-reply-btn" onClick={sendReply} disabled={replying}>
                {replying ? 'Sending...' : '📤 Send Reply'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;
