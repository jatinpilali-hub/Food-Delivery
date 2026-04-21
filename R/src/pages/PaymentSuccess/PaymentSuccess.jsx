import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useSearchParams, useNavigate } from 'react-router-dom';

const URL = 'http://localhost:4000';

const PaymentSuccess = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState('verifying');

  useEffect(() => {
    const verify = async () => {
      const sessionId = params.get('session_id');
      const restaurantId = params.get('restaurant_id');
      if (!sessionId || !restaurantId) { setStatus('error'); return; }
      try {
        const res = await axios.get(`${URL}/api/restaurant-payment/verify?session_id=${sessionId}&restaurant_id=${restaurantId}`);
        setStatus(res.data.success ? 'success' : 'error');
      } catch { setStatus('error'); }
    };
    verify();
  }, []);

  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'#f0fdf4', flexDirection:'column', gap:16, padding:40 }}>
      {status === 'verifying' && <p style={{ color:'#888' }}>Verifying payment...</p>}
      {status === 'success' && (
        <div style={{ background:'#fff', borderRadius:20, padding:48, textAlign:'center', boxShadow:'0 8px 40px rgba(0,0,0,0.09)', maxWidth:480, width:'100%' }}>
          <div style={{ fontSize:64, marginBottom:16 }}>✅</div>
          <h2 style={{ fontSize:26, fontWeight:800, color:'#1a1a2e', marginBottom:8 }}>Payment Successful!</h2>
          <p style={{ color:'#888', marginBottom:24 }}>Your ₹100 activation fee has been received. PJ Admin will review and approve your restaurant shortly.</p>
          <button onClick={() => navigate('/')} style={{ padding:'13px 32px', background:'linear-gradient(135deg,tomato,#ff6b35)', color:'#fff', border:'none', borderRadius:10, fontSize:15, fontWeight:700, cursor:'pointer' }}>
            Go to Login
          </button>
        </div>
      )}
      {status === 'error' && (
        <div style={{ background:'#fff', borderRadius:20, padding:48, textAlign:'center', boxShadow:'0 8px 40px rgba(0,0,0,0.09)', maxWidth:480, width:'100%' }}>
          <div style={{ fontSize:64, marginBottom:16 }}>❌</div>
          <h2 style={{ fontSize:26, fontWeight:800, color:'#1a1a2e', marginBottom:8 }}>Payment Failed</h2>
          <p style={{ color:'#888', marginBottom:24 }}>Something went wrong. Please try again.</p>
          <button onClick={() => navigate('/')} style={{ padding:'13px 32px', background:'#f0f0f0', color:'#555', border:'none', borderRadius:10, fontSize:15, cursor:'pointer' }}>Back</button>
        </div>
      )}
    </div>
  );
};

export default PaymentSuccess;
