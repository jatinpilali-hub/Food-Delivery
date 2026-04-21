import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './Notifications.css';

const URL = 'http://localhost:4000';

const typeIcon = {
  approval: '✅', rejection: '❌', order_update: '📦',
  delivery_issue: '🚨', general: '🔔', no_response: '📵'
};

const Notifications = ({ token }) => {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`${URL}/api/delivery/notifications`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(r => setNotes(r.data.notifications || []))
    .catch(() => {})
    .finally(() => setLoading(false));
  }, [token]);

  if (loading) return <div className="db-loading">Loading...</div>;

  return (
    <div className="db-notifications">
      <h2 className="db-page-title">Notifications</h2>
      {notes.length === 0 ? (
        <div className="db-empty">
          <span>🔔</span>
          <p>No notifications yet.</p>
        </div>
      ) : (
        <div className="db-notes-list">
          {notes.map(n => (
            <div key={n._id} className={`db-note-card ${!n.isRead ? 'unread' : ''}`}>
              <span className="db-note-icon">{typeIcon[n.type] || '🔔'}</span>
              <div className="db-note-body">
                <p className="db-note-title">{n.title}</p>
                <p className="db-note-msg">{n.message}</p>
                <p className="db-note-time">{new Date(n.createdAt).toLocaleString()}</p>
              </div>
              {!n.isRead && <span className="db-unread-dot" />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Notifications;
