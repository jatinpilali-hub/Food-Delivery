import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './DeliveryContact.css';

const URL = 'http://localhost:4000';

const DeliveryContact = ({ token }) => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await axios.get(`${URL}/api/orders/restaurant-orders`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        // Only orders with delivery boy assigned
        setOrders((res.data.orders || []).filter(o => o.deliveryBoyId));
      } catch { /* ignore */ }
      finally { setLoading(false); }
    };
    fetch();
  }, [token]);

  if (loading) return <div className="r-loading">Loading...</div>;

  return (
    <div className="r-delivery">
      <h2 className="r-page-title">Delivery Boys</h2>
      {orders.length === 0 ? (
        <div className="r-empty-state">
          <span>🛵</span>
          <p>No delivery boys assigned to your orders yet.</p>
          <small>PJ Admin assigns delivery boys to orders.</small>
        </div>
      ) : (
        <div className="r-delivery-list">
          {orders.map(o => {
            const boy = o.deliveryBoyId;
            return (
              <div key={o._id} className="r-delivery-card">
                <div className="r-delivery-avatar">{boy?.name?.[0] || '?'}</div>
                <div className="r-delivery-info">
                  <p className="r-delivery-name">{boy?.name || 'Unknown'}</p>
                  <p className="r-delivery-phone">📞 {boy?.phone || 'N/A'}</p>
                  <p className="r-delivery-order">Order: <strong>#{o._id?.slice(-6)}</strong> — {o.customerName}</p>
                  <span className="r-delivery-status">{o.status}</span>
                </div>
                <div className="r-delivery-actions">
                  {boy?.phone && (
                    <a href={`tel:${boy.phone}`} className="r-call-btn">📞 Call</a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default DeliveryContact;
