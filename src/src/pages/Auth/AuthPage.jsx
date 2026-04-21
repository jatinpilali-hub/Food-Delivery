import React, { useContext, useState } from 'react';
import './AuthPage.css';
import { StoreContext } from '../../context/StoreContext';
import axios from 'axios';
import { toast } from 'react-toastify';
import { assets } from '../../assets/frontend_assets/assets';

const AuthPage = () => {
  // Start on Sign Up so new users register first
  const [currState, setCurrState] = useState('Sign Up');
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const { login, url } = useContext(StoreContext);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (currState === 'Sign Up') {
        const res = await axios.post(`${url}/api/user/register`, {
          name: form.name,
          email: form.email,
          password: form.password,
        });
        if (res.data.success) {
          toast.success('Account created! Please log in.');
          setForm({ name: '', email: form.email, password: '' });
          setCurrState('Login');
        }
      } else {
        const res = await axios.post(`${url}/api/user/login`, {
          email: form.email,
          password: form.password,
        });
        if (res.data.success) {
          login(res.data.user, res.data.token);
          toast.success(`Welcome back, ${res.data.user.name}!`);
        }
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-left">
        <img src={assets.logo} alt="Logo" className="auth-logo" />
        <h1>Fresh food,<br />delivered fast.</h1>
        <p>Order from the best local restaurants with easy, on-demand delivery.</p>
      </div>

      <div className="auth-right">
        <div className="auth-card">
          <div className="auth-tabs">
            <button
              className={currState === 'Sign Up' ? 'active' : ''}
              onClick={() => setCurrState('Sign Up')}
            >
              Sign Up
            </button>
            <button
              className={currState === 'Login' ? 'active' : ''}
              onClick={() => setCurrState('Login')}
            >
              Login
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            {currState === 'Sign Up' && (
              <div className="auth-field">
                <label>Full Name</label>
                <input
                  type="text"
                  name="name"
                  placeholder="Enter your name"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </div>
            )}

            <div className="auth-field">
              <label>Email Address</label>
              <input
                type="email"
                name="email"
                placeholder="Enter your email"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="auth-field">
              <label>Password</label>
              <input
                type="password"
                name="password"
                placeholder="Enter your password"
                value={form.password}
                onChange={handleChange}
                required
                minLength={6}
              />
            </div>

            {currState === 'Sign Up' && (
              <div className="auth-terms">
                <input type="checkbox" id="terms" required />
                <label htmlFor="terms">
                  I agree to the <span>Terms of Use</span> & <span>Privacy Policy</span>
                </label>
              </div>
            )}

            <button type="submit" className="auth-submit" disabled={loading}>
              {loading
                ? 'Please wait...'
                : currState === 'Sign Up'
                ? 'Create Account'
                : 'Login'}
            </button>
          </form>

          <p className="auth-switch">
            {currState === 'Sign Up' ? (
              <>Already have an account?{' '}
                <span onClick={() => setCurrState('Login')}>Login here</span>
              </>
            ) : (
              <>New here?{' '}
                <span onClick={() => setCurrState('Sign Up')}>Create an account</span>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
