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
      const res = await axios.post(`${URL}/api/restaurants/login`, form);
      onLogin(res.data.token, res.data.restaurant);
      toast.success(`Welcome back, ${res.data.restaurant.name}!`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="r-login-page">
      <div className="r-login-card">
        <span className="r-login-icon">🍽️</span>
        <h2>Restaurant Login</h2>
        <p className="r-login-sub">JatPra Restaurant Portal</p>
        <form onSubmit={handleSubmit}>
          <div className="r-field">
            <label>Email</label>
            <input type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} placeholder="restaurant@email.com" required />
          </div>
          <div className="r-field" style={{ marginTop: 14 }}>
            <label>Password</label>
            <input type="password" value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} placeholder="Your password" required />
          </div>
          <button type="submit" className="r-submit-btn" style={{ marginTop: 20 }} disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
        <p className="r-login-link" style={{ marginTop: 16 }}>
          New restaurant? <span style={{ color: 'tomato', cursor: 'pointer', fontWeight: 600 }} onClick={() => navigate('/register')}>Register here</span>
        </p>
      </div>
    </div>
  );
};

export default Login;
