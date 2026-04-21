import React, { useContext, useEffect, useState } from 'react';
import './MyOrders.css';
import { StoreContext } from '../../context/StoreContext';
import axios from 'axios';
import BackButton from '../../components/BackButton/BackButton';

const STATUS_CONFIG = {
  'Pending':                 { color: '#f59e0b', bg: '#fffbeb' },
  'Preparing':               { color: '#3b82f6', bg: '#eff6ff' },
  'Food Ready':              { color: '#8b5cf6', bg: '#f5f3ff' },
  'Processing':              { color: '#3b82f6', bg: '#eff6ff' },
  'Shipped':                 { color: '#8b5cf6', bg: '#f5f3ff' },
  'Out for Delivery':        { color: '#f97316', bg: '#fff7ed' },
  'Delivered':               { color: '#10b981', bg: '#f0fdf4' },
  'Cancelled':               { color: '#ef4444', bg: '#fef2f2' },
  'Cancelled - No Response': { color: '#ef4444', bg: '#fef2f2' },
};

const Stars = ({ value }) => (
  <span className="mo-stars">
    {[1,2,3,4,5].map(s => (
      <span key={s} style={{ color: s <= Math.round(value || 0) ? '#f59e0b' : '#e0e0e0' }}>★</span>
    ))}
  </span>
);

const MyOrders = () => {
  const { url, user } = useContext(StoreContext);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    axios.get(`${url}/api/orders/user`, { params: { email: user.email } })
      .then(res => { if (res.data.success) setOrders(res.data.orders); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  const filters = ['All', 'Active', 'Delivered', 'Cancelled'];
  const filtered = [...orders].reverse().filter(o => {
    if (filter === 'All') return true;
    if (filter === 'Active') return !['Delivered','Cancelled','Cancelled - No Response'].includes(o.status);
    if (filter === 'Delivered') return o.status === 'Delivered';
    if (filter === 'Cancelled') return o.status.startsWith('Cancelled');
    return true;
  });

  if (!user) return (
    <div className="mo-page">
      <div className="mo-empty"><span>🔐</span><h3>Please sign in</h3><p>Sign in to view your orders.</p></div>
    </div>
  );

  return (
    <div className="mo-page">
      <BackButton />

      <div className="mo-header">
        <div>
          <h2 className="mo-title">My Orders</h2>
          <p className="mo-sub">{orders.length} order{orders.length !== 1 ? 's' : ''} placed</p>
        </div>
        <div className="mo-filters">
          {filters.map(f => (
            <button key={f} className={`mo-filter-btn ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>{f}</button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="mo-loading"><div className="mo-spinner" /><p>Loading orders...</p></div>
      ) : filtered.length === 0 ? (
        <div className="mo-empty">
          <span>📦</span>
          <h3>No orders found</h3>
          <p>{filter === 'All' ? 'Start shopping to see your orders here!' : `No ${filter.toLowerCase()} orders.`}</p>
        </div>
      ) : (
        <div className="mo-grid">
          {filtered.map(order => {
            const cfg = STATUS_CONFIG[order.status] || { color: '#888', bg: '#f5f5f5' };
            // Use first item's image as the card hero image
            const firstItem = order.items[0];
            const heroImg = firstItem?.image
              ? (firstItem.image.startsWith('http') ? firstItem.image : `${url}/images/${firstItem.image}`)
              : null;

            return (
              <div key={order._id} className="mo-card">
                {/* Hero image */}
                <div className="mo-card-img-wrap">
                  {heroImg
                    ? <img src={heroImg} alt={firstItem.name} className="mo-card-img"
                        onError={e => { e.target.style.display='none'; e.target.nextSibling.style.display='flex'; }} />
                    : null
                  }
                  <div className="mo-card-img-fallback" style={{ display: heroImg ? 'none' : 'flex' }}>🍽️</div>

                  {/* Status badge over image */}
                  <span className="mo-card-status" style={{ color: cfg.color, background: cfg.bg }}>
                    {order.status}
                  </span>

                  {/* Item count badge */}
                  {order.items.length > 1 && (
                    <span className="mo-card-count">+{order.items.length - 1} more</span>
                  )}
                </div>

                {/* Card body */}
                <div className="mo-card-body">
                  {/* Item names */}
                  <h3 className="mo-card-name">
                    {order.items.map(i => `${i.name} ×${i.quantity}`).join(', ')}
                  </h3>

                  {/* Date + order ID */}
                  <p className="mo-card-meta">
                    {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    &nbsp;·&nbsp;
                    <span className="mo-card-id">#{order._id.slice(-6).toUpperCase()}</span>
                  </p>

                  {/* Address */}
                  <p className="mo-card-address">{order.address}</p>

                  {/* Track delivery — opens Google Maps for active orders */}
                  {['Out for Delivery','Shipped','Preparing','Food Ready','Pending'].includes(order.status) && order.address && (
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(order.address)}`}
                      target="_blank" rel="noreferrer"
                      className="mo-track-btn"
                    >
                      📍 View on Map
                    </a>
                  )}

                  {/* Price row */}
                  <div className="mo-card-footer">
                    <span className="mo-card-price">₹{order.totalPrice.toFixed(2)}</span>
                    <span className="mo-card-pay">{order.paymentMethod || 'COD'}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyOrders;
