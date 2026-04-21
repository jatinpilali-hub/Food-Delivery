import React from 'react';
import '../About/About.css';
import './Delivery.css';
import BackButton from '../../components/BackButton/BackButton';

const Delivery = () => (
  <div className="static-page">
    <div className="static-hero">
      <h1>Delivery Information</h1>
      <p>Everything you need to know about how we deliver.</p>
    </div>
    <div className="static-content">
      <BackButton />
      <section>
        <h2>Delivery Areas</h2>
        <p>We currently deliver across all major cities and surrounding areas. Enter your address at checkout to confirm availability in your location.</p>
      </section>
      <section>
        <h2>Delivery Times</h2>
        <div className="delivery-table">
          <div className="delivery-row header">
            <span>Order Time</span><span>Estimated Delivery</span>
          </div>
          <div className="delivery-row">
            <span>Mon – Fri, 9am – 9pm</span><span>20 – 35 mins</span>
          </div>
          <div className="delivery-row">
            <span>Sat – Sun, 10am – 10pm</span><span>25 – 45 mins</span>
          </div>
          <div className="delivery-row">
            <span>Peak hours (12–2pm, 7–9pm)</span><span>35 – 55 mins</span>
          </div>
        </div>
      </section>
      <section>
        <h2>Delivery Fee</h2>
        <p>A flat delivery fee of <strong>₹2</strong> applies to all orders. Orders above ₹500 qualify for free delivery.</p>
      </section>
      <section>
        <h2>Tracking Your Order</h2>
        <p>Once your order is placed, you can track its status in real time from the <strong>My Orders</strong> page. You'll see updates as your order moves from Processing → Shipped → Delivered.</p>
      </section>
    </div>
  </div>
);

export default Delivery;
