import React from 'react';
import { useNavigate } from 'react-router-dom';

const PaymentCancel = () => {
  const navigate = useNavigate();
  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'#fffbeb', flexDirection:'column', gap:16, padding:40 }}>
      <div style={{ background:'#fff', borderRadius:20, padding:48, textAlign:'center', boxShadow:'0 8px 40px rgba(0,0,0,0.09)', maxWidth:480, width:'100%' }}>
        <div style={{ fontSize:64, marginBottom:16 }}>⚠️</div>
        <h2 style={{ fontSize:26, fontWeight:800, color:'#1a1a2e', marginBottom:8 }}>Payment Cancelled</h2>
        <p style={{ color:'#888', marginBottom:24 }}>You cancelled the payment. You can pay the ₹100 activation fee later from your registration confirmation page.</p>
        <button onClick={() => navigate('/')} style={{ padding:'13px 32px', background:'linear-gradient(135deg,tomato,#ff6b35)', color:'#fff', border:'none', borderRadius:10, fontSize:15, fontWeight:700, cursor:'pointer' }}>
          Back to Login
        </button>
      </div>
    </div>
  );
};

export default PaymentCancel;
