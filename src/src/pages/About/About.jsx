import React from 'react';
import './About.css';
import BackButton from '../../components/BackButton/BackButton';

const About = () => (
  <div className="static-page">
    <div className="static-hero">
      <h1>About Us</h1>
      <p>Fresh food, delivered fast — that's our promise.</p>
    </div>
    <div className="static-content">
      <BackButton />
      <section>
        <h2>Who We Are</h2>
        <p>Tomato is an on-demand food delivery platform connecting hungry customers with the best local restaurants. Founded in 2020, we've grown to serve thousands of happy customers every day.</p>
      </section>
      <section>
        <h2>Our Mission</h2>
        <p>We believe great food should be accessible to everyone. Our mission is to make ordering your favourite meals as easy and enjoyable as eating them.</p>
      </section>
      <section>
        <h2>Why Choose Us</h2>
        <div className="about-cards">
          <div className="about-card">
            <span>🚀</span>
            <h3>Fast Delivery</h3>
            <p>Average delivery time under 30 minutes.</p>
          </div>
          <div className="about-card">
            <span>🍽️</span>
            <h3>Wide Selection</h3>
            <p>Hundreds of dishes across every cuisine.</p>
          </div>
          <div className="about-card">
            <span>🔒</span>
            <h3>Secure Payments</h3>
            <p>Powered by Stripe — your data is always safe.</p>
          </div>
          <div className="about-card">
            <span>⭐</span>
            <h3>Top Quality</h3>
            <p>Only the highest-rated restaurants on our platform.</p>
          </div>
        </div>
      </section>
    </div>
  </div>
);

export default About;
