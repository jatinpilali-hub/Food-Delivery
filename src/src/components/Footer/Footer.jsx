import React, { useState } from 'react';
import './Footer.css';
import { assets } from '../../assets/frontend_assets/assets';
import { Link } from 'react-router-dom';

const Footer = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email.trim()) { setSubscribed(true); setEmail(''); }
  };

  return (
    <footer className="footer" id="footer">
      {/* Top accent bar */}
      <div className="footer-accent" />

      <div className="footer-inner">
        <div className="footer-grid">

          {/* Brand */}
          <div className="footer-brand">
            <Link to="/">
              <img src={assets.logo} alt="JatPra" className="footer-logo" />
            </Link>
            <p className="footer-tagline">
              Fresh food delivered fast. Order from the best local restaurants with easy, on-demand delivery.
            </p>
            <div className="footer-social">
              <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook">
                <img src={assets.facebook_icon} alt="Facebook" />
              </a>
              <a href="https://twitter.com" target="_blank" rel="noreferrer" aria-label="Twitter">
                <img src={assets.twitter_icon} alt="Twitter" />
              </a>
              <a href="https://linkedin.com" target="_blank" rel="noreferrer" aria-label="LinkedIn">
                <img src={assets.linkedin_icon} alt="LinkedIn" />
              </a>
            </div>
          </div>

          {/* Company links */}
          <div className="footer-col">
            <h3 className="footer-heading">Company</h3>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/about">About Us</Link></li>
              <li><Link to="/delivery">Delivery</Link></li>
              <li><Link to="/privacy">Privacy Policy</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div className="footer-col">
            <h3 className="footer-heading">Get In Touch</h3>
            <ul>
              <li>
                <a href="tel:+12124567890">
                  <span className="footer-contact-icon">📞</span> +1-212-456-7890
                </a>
              </li>
              <li>
                <a href="mailto:contact@jatpra.com">
                  <span className="footer-contact-icon">✉️</span> contact@jatpra.com
                </a>
              </li>
              <li>
                <span className="footer-contact-icon">📍</span> New York, NY 10001
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="footer-col">
            <h3 className="footer-heading">Newsletter</h3>
            <p className="footer-newsletter-text">Get deals & updates straight to your inbox.</p>
            {subscribed ? (
              <div className="footer-subscribed">🎉 Thanks for subscribing!</div>
            ) : (
              <form className="footer-newsletter-form" onSubmit={handleSubscribe}>
                <input
                  type="email"
                  placeholder="Your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <button type="submit">Subscribe</button>
              </form>
            )}
          </div>

        </div>

        {/* Bottom bar */}
        <div className="footer-bottom">
          <p>© 2026 JatPra Food Delivery — All Rights Reserved.</p>
          <div className="footer-bottom-links">
            <Link to="/privacy">Privacy</Link>
            <Link to="/delivery">Delivery</Link>
            <Link to="/about">About</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
