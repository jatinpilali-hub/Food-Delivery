import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import './Users.css';

const URL = 'http://localhost:4000';

const Users = ({ token }) => {
  const [users, setUsers]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState('');

  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    axios.get(`${URL}/api/pjadmin/users`, { headers })
      .then(r => setUsers(r.data.users || []))
      .catch(() => toast.error('Failed to load users'))
      .finally(() => setLoading(false));
  }, [token]);

  const filtered = users.filter(u => {
    const q = search.toLowerCase();
    return !q || u.name?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q);
  });

  return (
    <div className="pj-users">
      <h2 className="pj-title">👥 Users</h2>

      {/* Stats + Search row */}
      <div className="pj-users-header">
        <div className="pj-users-stat">
          <span>{loading ? '…' : users.length}</span>
          <p>Total Registered Users</p>
        </div>
        <div className="pj-users-stat pj-users-stat-active">
          <span>{loading ? '…' : users.filter(u => u.profilePicture).length}</span>
          <p>With Profile Photo</p>
        </div>
        <input
          className="pj-search-input"
          placeholder="🔍 Search by name or email..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="pj-users-skeleton">
          {[1,2,3,4,5].map(i => <div key={i} className="pj-skeleton-row" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="pj-empty-state">
          <span>👤</span>
          <p>{search ? `No users matching "${search}"` : 'No users registered yet.'}</p>
        </div>
      ) : (
        <div className="pj-users-table">
          <div className="pj-users-thead">
            <span>#</span>
            <span>User</span>
            <span>Email</span>
            <span>Profile Photo</span>
            <span>Joined</span>
          </div>
          {filtered.map((u, i) => (
            <div key={u._id} className="pj-users-row">
              <span className="pj-user-num">{i + 1}</span>
              <div className="pj-user-name-cell">
                <div className="pj-user-avatar">
                  {u.profilePicture
                    ? <img src={`${URL}/images/${u.profilePicture}`} alt={u.name} />
                    : <span>{u.name?.[0]?.toUpperCase() || '?'}</span>
                  }
                </div>
                <span className="pj-user-name">{u.name}</span>
              </div>
              <span className="pj-user-email">{u.email}</span>
              <span className={`pj-user-photo-status ${u.profilePicture ? 'has-photo' : ''}`}>
                {u.profilePicture ? '✅ Uploaded' : '—'}
              </span>
              <span className="pj-user-date">
                {new Date(u.createdAt).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })}
              </span>
            </div>
          ))}
        </div>
      )}

      {!loading && filtered.length > 0 && (
        <p className="pj-users-count">Showing {filtered.length} of {users.length} users</p>
      )}
    </div>
  );
};

export default Users;
