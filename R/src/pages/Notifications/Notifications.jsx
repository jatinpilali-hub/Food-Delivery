import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './Notifications.css';

const URL = 'http://localhost:4000';

const typeIcon = { approval:'✅', rejection:'❌', order_update:'📦', delivery_issue:'🚨', general:'🔔', payment:'💳' };

const Notifications = ({ token }) => {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await axios.get(`${URL}/api/restaurants/notifications`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setNotes(res.data.notifications || []);
      } catch { /* ignore */ }
      finally { setLoading(false); }
    };
    fetch();
  }, [token]);

  if (loading) return <div className="r-loading">Loading notifications...</div>;

  return (
    <div className="r-notifications">
      <h2 className="r-page-title">Notifications</h2>
      {notes.length === 0 ? (
        <div className="r-empty-state"><span>🔔</span><p>No notifications yet.</p></div>
      ) : (
        <div className="r-notes-list">
          {notes.map(n => (
            <div key={n._id} className={`r-note-card ${!n.isRead ? 'unread' : ''}`}>
              <span className="r-note-icon">{typeIcon[n.type] || '🔔'}</span>
              <div className="r-note-body">
                <p className="r-note-title">{n.title}</p>
                <p className="r-note-msg">{n.message}</p>
                <p className="r-note-time">{new Date(n.createdAt).toLocaleString()}</p>
              </div>
              {!n.isRead && <span className="r-unread-dot" />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Notifications;
