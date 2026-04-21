import React, { useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import './Register.css';

const URL = 'http://localhost:4000';

const Register = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    name: '', age: '', phone: '', email: '', password: '',
    licenseNumber: '', bikeModel: '', bikeNumber: '', bikeCC: '', workingArea: ''
  });

  const handleChange = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    if (Number(form.age) < 18) return toast.error('You must be at least 18 years old');
    setLoading(true);
    try {
      await axios.post(`${URL}/api/delivery/register`, form);
      setSubmitted(true);
      toast.success('Application submitted successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  if (submitted) return (
    <div className="db-register-page">
      <div className="db-register-card">
        <span className="db-success-icon">✅</span>
        <h2>Application Submitted!</h2>
        <p>Your delivery partner application has been submitted to PJ Admin for review.</p>
        <p className="db-note">You will be notified once your application is approved. This usually takes 24–48 hours.</p>
        <button className="db-submit-btn" onClick={() => navigate('/')}>Go to Login</button>
      </div>
    </div>
  );

  return (
    <div className="db-register-page">
      <div className="db-register-card">
        <div className="db-register-header">
          <span>🛵</span>
          <h2>Join as Delivery Partner</h2>
          <p>Deliver food, earn money with JatPra</p>
        </div>

        <form onSubmit={handleSubmit} className="db-register-form">
          {/* Personal Details */}
          <div className="db-section-label">Personal Details</div>
          <div className="db-row">
            <div className="db-field">
              <label>Full Name *</label>
              <input name="name" value={form.name} onChange={handleChange} placeholder="Your full name" required />
            </div>
            <div className="db-field">
              <label>Age *</label>
              <input name="age" type="number" value={form.age} onChange={handleChange} placeholder="Must be 18+" min="18" max="60" required />
            </div>
          </div>
          <div className="db-row">
            <div className="db-field">
              <label>Phone Number *</label>
              <input name="phone" value={form.phone} onChange={handleChange} placeholder="+91 XXXXXXXXXX" required />
            </div>
            <div className="db-field">
              <label>Email Address *</label>
              <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="your@email.com" required />
            </div>
          </div>
          <div className="db-field">
            <label>Password *</label>
            <input name="password" type="password" value={form.password} onChange={handleChange} placeholder="Min 6 characters" required />
          </div>

          {/* License & Vehicle */}
          <div className="db-section-label">License & Vehicle Details</div>
          <div className="db-field">
            <label>Driving License Number *</label>
            <input name="licenseNumber" value={form.licenseNumber} onChange={handleChange} placeholder="e.g. MH0120230012345" required />
          </div>
          <div className="db-row">
            <div className="db-field">
              <label>Bike Model *</label>
              <input name="bikeModel" value={form.bikeModel} onChange={handleChange} placeholder="e.g. Honda Activa 6G" required />
            </div>
            <div className="db-field">
              <label>Bike Registration No. *</label>
              <input name="bikeNumber" value={form.bikeNumber} onChange={handleChange} placeholder="e.g. MH12AB1234" required />
            </div>
          </div>
          <div className="db-field">
            <label>Engine CC (optional)</label>
            <input name="bikeCC" value={form.bikeCC} onChange={handleChange} placeholder="e.g. 110cc" />
          </div>

          {/* Work Area */}
          <div className="db-section-label">Work Preference</div>
          <div className="db-field">
            <label>Area / City of Working *</label>
            <input name="workingArea" value={form.workingArea} onChange={handleChange} placeholder="e.g. Andheri, Mumbai" required />
            <span className="db-hint">Orders near this area will be auto-assigned to you</span>
          </div>

          <button type="submit" className="db-submit-btn" disabled={loading}>
            {loading ? 'Submitting...' : '🚀 Submit Application'}
          </button>
          <p className="db-login-link">Already a partner? <span onClick={() => navigate('/')}>Login here</span></p>
        </form>
      </div>
    </div>
  );
};

export default Register;
