import React, { useContext, useEffect, useState } from 'react';
import './PaymentSuccess.css';
import { useSearchParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { StoreContext } from '../../context/StoreContext';
import BackButton from '../../components/BackButton/BackButton';

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();
  const { url, setCartItems } = useContext(StoreContext);
  const navigate = useNavigate();
  const [status, setStatus] = useState('verifying');
  const [order, setOrder] = useState(null);
  const orderId = searchParams.get('orderId');

  useEffect(() => {
    const verify = async () => {
      try {
        const res = await axios.get(`${url}/api/payment/verify?orderId=${orderId}`);
        if (res.data.success) {
          setCartItems({});
          setOrder(res.data.order);
          setStatus('success');
        } else {
          setStatus('error');
        }
      } catch {
        setStatus('error');
      }
    };
    if (orderId) verify();
    else setStatus('error');
  }, [orderId]);

  if (status === 'verifying') {
    return (
      <div className="ps-page">
        <div className="ps-spinner" />
        <p className="ps-verifying-text">Verifying your payment...</p>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="ps-page">
        <div className="ps-icon error">✕</div>
        <h2>Something went wrong</h2>
        <p>We couldn't verify your payment. Please contact support.</p>
        <button className="ps-btn primary" onClick={() => navigate('/')}>Go Home</button>
      </div>
    );
  }

  return (
    <div className="ps-page">
      <div className="ps-card">
        <BackButton />
        {/* Animated checkmark */}
        <div className="ps-check-wrapper">
          <svg className="ps-checkmark" viewBox="0 0 52 52">
            <circle className="ps-checkmark-circle" cx="26" cy="26" r="25" fill="none" />
            <path className="ps-checkmark-check" fill="none" d="M14.1 27.2l7.1 7.2 16.7-16.8" />
          </svg>
        </div>

        <h2 className="ps-title">Payment Successful!</h2>
        <p className="ps-subtitle">Thank you for your order. We're getting it ready for you.</p>

        {/* Order summary */}
        {order && (
          <div className="ps-order-box">
            <div className="ps-order-row">
              <span>Order ID</span>
              <span className="ps-order-id">#{order._id?.slice(-8).toUpperCase()}</span>
            </div>
            <div className="ps-order-row">
              <span>Customer</span>
              <span>{order.customerName}</span>
            </div>
            <div className="ps-order-row">
              <span>Deliver to</span>
              <span>{order.address}</span>
            </div>
            <div className="ps-order-row">
              <span>Items</span>
              <span>{order.items?.map(i => `${i.name} ×${i.quantity}`).join(', ')}</span>
            </div>
            <div className="ps-order-row total">
              <span>Total Paid</span>
              <span>₹{order.totalPrice?.toFixed(2)}</span>
            </div>
            <div className="ps-order-row">
              <span>Status</span>
              <span className="ps-status-badge">{order.status}</span>
            </div>
          </div>
        )}

        <div className="ps-actions">
          <button className="ps-btn primary" onClick={() => navigate('/myorders')}>
            Track My Order
          </button>
          <button className="ps-btn secondary" onClick={() => navigate('/')}>
            Continue Shopping
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentSuccess;
