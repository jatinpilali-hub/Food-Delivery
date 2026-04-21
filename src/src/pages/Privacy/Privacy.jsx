import React from 'react';
import '../About/About.css';
import BackButton from '../../components/BackButton/BackButton';

const Privacy = () => (
  <div className="static-page">
    <div className="static-hero">
      <h1>Privacy Policy</h1>
      <p>Last updated: March 2026</p>
    </div>
    <div className="static-content">
      <BackButton />
      <section>
        <h2>Information We Collect</h2>
        <p>We collect information you provide directly — such as your name, email address, delivery address, and payment details when you register or place an order.</p>
      </section>
      <section>
        <h2>How We Use Your Information</h2>
        <p>Your information is used to process orders, send delivery updates, improve our services, and communicate with you about your account. We never sell your personal data to third parties.</p>
      </section>
      <section>
        <h2>Payment Security</h2>
        <p>All payments are processed securely through Stripe. We do not store your card details on our servers. Stripe is PCI-DSS compliant and uses industry-standard encryption.</p>
      </section>
      <section>
        <h2>Cookies</h2>
        <p>We use cookies to keep you logged in and remember your cart. You can disable cookies in your browser settings, but some features may not work correctly.</p>
      </section>
      <section>
        <h2>Your Rights</h2>
        <p>You have the right to access, update, or delete your personal data at any time. Contact us at <strong>contact@tomato.com</strong> to make a request.</p>
      </section>
      <section>
        <h2>Contact</h2>
        <p>If you have any questions about this policy, reach us at <strong>contact@tomato.com</strong> or call <strong>+1-212-456-7890</strong>.</p>
      </section>
    </div>
  </div>
);

export default Privacy;
