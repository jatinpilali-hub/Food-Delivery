import React, { useEffect } from 'react';
import './PaymentCancel.css';
import { useSearchParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { StoreContext } from '../../context/StoreContext';
import { useContext } from 'react';
import BackButton from '../../components/BackButton/BackButton';

const PaymentCancel = () => {
  const [searchParams] = useSearchParams();
  const { url } = useContext(StoreContext);
  const navigate = useNavigate();
  const orderId = searchParams.get('orderId');

  useEffect(() => {
    // Clean up the pending order
    if (orderId) {
      axios.get(`${url}/api/payment/cancel?orderId=${orderId}`).catch(() => {});
    }
  }, [orderId]);

  return (
    <div className="payment-cancel">
      <BackButton />
      <div className="cancel-icon">✕</div>
      <h2>Payment Cancelled</h2>
      <p>Your payment was cancelled. Your cart is still saved.</p>
      <div className="cancel-actions">
        <button onClick={() => navigate('/order')}>Try Again</button>
        <button className="secondary" onClick={() => navigate('/cart')}>Back to Cart</button>
      </div>
    </div>
  );
};

export default PaymentCancel;
