import React, { useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import './Login.css';

const URL = 'http://localhost:4000';

const Login = ({ onLogin }) => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post(`${URL}/api/pjadmin/login`, form);
      onLogin(res.data.token);
      toast.success('Welcome, PJ Admin!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="pj-login-page">
      <div className="pj-login-card">
        <span className="pj-login-icon">👑</span>
        <h2>PJ Admin Login</h2>
        <p>JatPra Control Panel</p>
        <form onSubmit={handleSubmit}>
          <div className="pj-field">
            <label>Email</label>
            <input type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} placeholder="pjadmin@jatpra.com" required />
          </div>
          <div className="pj-field">
            <label>Password</label>
            <input type="password" value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} placeholder="Password" required />
          </div>
          <button type="submit" className="pj-login-btn" disabled={loading}>{loading ? 'Logging in...' : 'Login'}</button>
        </form>
      </div>
    </div>
  );
};

export default Login;
