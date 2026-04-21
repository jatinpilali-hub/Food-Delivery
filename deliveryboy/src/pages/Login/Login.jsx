import React, { useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import './Login.css';

const URL = 'http://localhost:4000';

const Login = ({ onLogin }) => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post(`${URL}/api/delivery/login`, form);
      onLogin(res.data.token, res.data.deliveryBoy);
      toast.success(`Welcome back, ${res.data.deliveryBoy.name}!`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="db-login-page">
      <div className="db-login-card">
        <span className="db-login-icon">🛵</span>
        <h2>Delivery Partner Login</h2>
        <p>JatPra Delivery Portal</p>
        <form onSubmit={handleSubmit}>
          <div className="db-field">
            <label>Email</label>
            <input type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} placeholder="your@email.com" required />
          </div>
          <div className="db-field" style={{ marginTop: 14 }}>
            <label>Password</label>
            <input type="password" value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} placeholder="Your password" required />
          </div>
          <button type="submit" className="db-submit-btn" style={{ marginTop: 20 }} disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
        <p className="db-login-link" style={{ marginTop: 16 }}>
          New partner? <span onClick={() => navigate('/register')}>Apply here</span>
        </p>
      </div>
    </div>
  );
};

export default Login;
