import React, { useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import './Register.css';

const URL = 'http://localhost:4000';

const Register = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1=form, 2=payment
  const [restaurantId, setRestaurantId] = useState('');
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '', ownerName: '', email: '', phone: '',
    address: '', cuisineType: '', licenseNumber: '', password: ''
  });
  const [image, setImage] = useState(null);

  const handleChange = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (image) fd.append('image', image);
      const res = await axios.post(`${URL}/api/restaurants/register`, fd);
      setRestaurantId(res.data.id);
      toast.success('Registration submitted!');
      setStep(2);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  const handlePayment = async () => {
    setLoading(true);
    try {
      const res = await axios.post(`${URL}/api/restaurant-payment/create-session/${restaurantId}`);
      window.location.href = res.data.url;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Payment failed');
    } finally { setLoading(false); }
  };

  if (step === 2) return (
    <div className="r-register-page">
      <div className="r-register-card">
        <div className="r-register-icon">✅</div>
        <h2>Registration Submitted!</h2>
        <p>Your restaurant details have been submitted. To complete registration, please pay the <strong>₹100 activation fee</strong>.</p>
        <p className="r-note">After payment, PJ Admin will review and approve your account.</p>
        <button className="r-pay-btn" onClick={handlePayment} disabled={loading}>
          {loading ? 'Redirecting...' : '💳 Pay ₹100 Activation Fee'}
        </button>
        <button className="r-skip-btn" onClick={() => navigate('/')}>Pay Later / Login</button>
      </div>
    </div>
  );

  return (
    <div className="r-register-page">
      <div className="r-register-card">
        <div className="r-register-header">
          <span className="r-register-icon">🍽️</span>
          <h2>Register Your Restaurant</h2>
          <p>Join JatPra Food Delivery Platform</p>
        </div>
        <form onSubmit={handleSubmit} className="r-register-form">
          <div className="r-form-row">
            <div className="r-field">
              <label>Restaurant Name *</label>
              <input name="name" value={form.name} onChange={handleChange} placeholder="e.g. Spice Garden" required />
            </div>
            <div className="r-field">
              <label>Owner Name *</label>
              <input name="ownerName" value={form.ownerName} onChange={handleChange} placeholder="Full name" required />
            </div>
          </div>
          <div className="r-form-row">
            <div className="r-field">
              <label>Email *</label>
              <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="restaurant@email.com" required />
            </div>
            <div className="r-field">
              <label>Phone *</label>
              <input name="phone" value={form.phone} onChange={handleChange} placeholder="+91 XXXXXXXXXX" required />
            </div>
          </div>
          <div className="r-field">
            <label>Address *</label>
            <input name="address" value={form.address} onChange={handleChange} placeholder="Full restaurant address" required />
          </div>
          <div className="r-form-row">
            <div className="r-field">
              <label>Cuisine Type *</label>
              <select name="cuisineType" value={form.cuisineType} onChange={handleChange} required>
                <option value="">Select cuisine</option>
                {['Indian','Chinese','Italian','Fast Food','South Indian','North Indian','Continental','Desserts','Beverages'].map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="r-field">
              <label>FSSAI / License No. *</label>
              <input name="licenseNumber" value={form.licenseNumber} onChange={handleChange} placeholder="License number" required />
            </div>
          </div>
          <div className="r-field">
            <label>Restaurant Image</label>
            <input type="file" accept="image/*" onChange={e => setImage(e.target.files[0])} />
          </div>
          <div className="r-field">
            <label>Password *</label>
            <input name="password" type="password" value={form.password} onChange={handleChange} placeholder="Min 6 characters" required />
          </div>
          <button type="submit" className="r-submit-btn" disabled={loading}>
            {loading ? 'Submitting...' : 'Submit Registration'}
          </button>
          <p className="r-login-link">Already registered? <a href="/">Login here</a></p>
        </form>
      </div>
    </div>
  );
};

export default Register;
