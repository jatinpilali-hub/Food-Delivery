import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import './AllOrders.css';

const URL = 'http://localhost:4000';

const STATUS_COLORS = {
  Pending: '#fff7ed', Processing: '#eff6ff', Preparing: '#eff6ff',
  'Food Ready': '#f0fdf4', Shipped: '#f5f3ff', 'Out for Delivery': '#fefce8',
  Delivered: '#f0fdf4', Cancelled: '#fef2f2', 'Cancelled - No Response': '#fef2f2'
};

const ALL_STATUSES = ['All','Pending','Processing','Preparing','Food Ready',
  'Shipped','Out for Delivery','Delivered','Cancelled'];

const AllOrders = ({ token }) => {
  const [orders, setOrders]     = useState([]);
  const [boys, setBoys]         = useState([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [detailModal, setDetailModal]   = useState(null);

  const headers = { Authorization: `Bearer ${token}` };

  const fetchAll = async () => {
    try {
      const [ordRes, boyRes] = await Promise.all([
        axios.get(`${URL}/api/pjadmin/orders`, { headers }),
        axios.get(`${URL}/api/pjadmin/delivery-boys?status=approved`, { headers })
      ]);
      setOrders(ordRes.data.orders || []);
      setBoys(boyRes.data.deliveryBoys || []);
    } catch { toast.error('Failed to load orders'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchAll(); }, []);

  const assignDelivery = async (orderId, deliveryBoyId) => {
    if (!deliveryBoyId) return;
    try {
      await axios.put(`${URL}/api/pjadmin/orders/${orderId}/assign-delivery`,
        { deliveryBoyId }, { headers });
      toast.success('Delivery boy assigned!');
      fetchAll();
    } catch { toast.error('Failed to assign'); }
  };

  const updateStatus = async (orderId, status) => {
    try {
      await axios.put(`${URL}/api/orders/${orderId}/status`, { status }, { headers });
      toast.success(`Status updated to ${status}`);
      fetchAll();
    } catch { toast.error('Failed to update status'); }
  };

  // Filter orders
  const filtered = orders.filter(o => {
    const matchStatus = statusFilter === 'All' || o.status === statusFilter;
    const q = search.toLowerCase();
    const matchSearch = !q ||
      o.customerName?.toLowerCase().includes(q) ||
      o.customerEmail?.toLowerCase().includes(q) ||
      o._id?.toLowerCase().includes(q) ||
      o.address?.toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  // Stats
  const stats = {
    total: orders.length,
    pending: orders.filter(o => o.status === 'Pending').length,
    delivered: orders.filter(o => o.status === 'Delivered').length,
    revenue: orders.filter(o => o.status === 'Delivered').reduce((s, o) => s + (o.totalPrice || 0), 0)
  };

  if (loading) return <div className="pj-loading">Loading orders...</div>;

  return (
    <div className="pj-all-orders">
      <h2 className="pj-title">All Orders</h2>

      {/* Stats row */}
      <div className="pj-order-stats">
        <div className="pj-ostat" style={{ background: '#eff6ff' }}>
          <p>{stats.total}</p><span>Total Orders</span>
        </div>
        <div className="pj-ostat" style={{ background: '#fff7ed' }}>
          <p>{stats.pending}</p><span>Pending</span>
        </div>
        <div className="pj-ostat" style={{ background: '#f0fdf4' }}>
          <p>{stats.delivered}</p><span>Delivered</span>
        </div>
        <div className="pj-ostat" style={{ background: '#faf5ff' }}>
          <p>₹{stats.revenue.toFixed(0)}</p><span>Revenue</span>
        </div>
      </div>

      {/* Filters */}
      <div className="pj-order-filters">
        <input
          className="pj-search-input"
          placeholder="🔍 Search by name, email, order ID..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <div className="pj-status-filters">
          {ALL_STATUSES.map(s => (
            <button key={s}
              className={`pj-sf-btn ${statusFilter === s ? 'active' : ''}`}
              onClick={() => setStatusFilter(s)}>
              {s}
            </button>
          ))}
        </div>
      </div>

      <p className="pj-result-count">Showing {filtered.length} of {orders.length} orders</p>

      {filtered.length === 0 ? (
        <p className="pj-empty">No orders match your filters.</p>
      ) : (
        <div className="pj-orders-list">
          {filtered.map(o => (
            <div key={o._id} className="pj-order-card">
              <div className="pj-order-top">
                <div>
                  <p className="pj-order-id">#{o._id?.slice(-8)}</p>
                  <p className="pj-order-customer">{o.customerName}</p>
                  <p className="pj-order-email">{o.customerEmail}</p>
                  <p className="pj-order-addr">📍 {o.address}</p>
                  {o.restaurantId && <p className="pj-order-rest">🏪 {o.restaurantId.name}</p>}
                </div>
                <div className="pj-order-right">
                  <p className="pj-order-total">₹{o.totalPrice}</p>
                  <span className="pj-order-status-badge"
                    style={{ background: STATUS_COLORS[o.status] || '#f5f5f5' }}>
                    {o.status}
                  </span>
                  <p className="pj-order-date">{new Date(o.createdAt).toLocaleDateString()}</p>
                  <button className="pj-detail-btn" onClick={() => setDetailModal(o)}>
                    👁️ Details
                  </button>
                </div>
              </div>

              <div className="pj-order-items">
                {o.items?.map((item, i) => (
                  <span key={i} className="pj-item-tag">{item.name} ×{item.quantity}</span>
                ))}
              </div>

              <div className="pj-order-controls">
                {/* Status update */}
                <div className="pj-control-group">
                  <label>Update Status:</label>
                  <select
                    value={o.status}
                    onChange={e => updateStatus(o._id, e.target.value)}
                    className="pj-assign-select"
                  >
                    {ALL_STATUSES.filter(s => s !== 'All').map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                {/* Assign delivery boy */}
                <div className="pj-control-group">
                  <label>Assign Delivery Boy:</label>
                  <select
                    value={o.deliveryBoyId?._id || o.deliveryBoyId || ''}
                    onChange={e => assignDelivery(o._id, e.target.value)}
                    className="pj-assign-select"
                  >
                    <option value="">-- Select --</option>
                    {boys.map(b => (
                      <option key={b._id} value={b._id}>
                        {b.name} — {b.workingArea} ({b.isAvailable ? '🟢 Available' : '🔴 Busy'})
                      </option>
                    ))}
                  </select>
                  {o.deliveryBoyId && (
                    <span className="pj-assigned-badge">
                      🛵 {o.deliveryBoyId.name || 'Assigned'}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Order Detail Modal */}
      {detailModal && (
        <div className="pj-modal-overlay" onClick={() => setDetailModal(null)}>
          <div className="pj-detail-modal" onClick={e => e.stopPropagation()}>
            <div className="pj-detail-header">
              <h3>Order #{detailModal._id?.slice(-8)}</h3>
              <button className="pj-close-btn" onClick={() => setDetailModal(null)}>✕</button>
            </div>
            <div className="pj-detail-body">
              <div className="pj-detail-section">
                <p className="pj-detail-label">Customer</p>
                <p>{detailModal.customerName}</p>
                <p>{detailModal.customerEmail}</p>
                {detailModal.phone && <p>📞 {detailModal.phone}</p>}
                <p>📍 {detailModal.address}</p>
              </div>
              <div className="pj-detail-section">
                <p className="pj-detail-label">Order Info</p>
                <p>Status: <strong>{detailModal.status}</strong></p>
                <p>Payment: <strong>{detailModal.paymentStatus || detailModal.isPaid ? 'Paid' : 'Pending'}</strong></p>
                <p>Total: <strong>₹{detailModal.totalPrice}</strong></p>
                <p>Date: {new Date(detailModal.createdAt).toLocaleString()}</p>
              </div>
              <div className="pj-detail-section">
                <p className="pj-detail-label">Items Ordered</p>
                {detailModal.items?.map((item, i) => (
                  <div key={i} className="pj-detail-item">
                    <span>{item.name}</span>
                    <span>×{item.quantity}</span>
                    <span>₹{item.price * item.quantity}</span>
                  </div>
                ))}
              </div>
              {detailModal.restaurantId && (
                <div className="pj-detail-section">
                  <p className="pj-detail-label">Restaurant</p>
                  <p>{detailModal.restaurantId.name}</p>
                </div>
              )}
              {detailModal.deliveryBoyId && (
                <div className="pj-detail-section">
                  <p className="pj-detail-label">Delivery Boy</p>
                  <p>{detailModal.deliveryBoyId.name}</p>
                  <p>📞 {detailModal.deliveryBoyId.phone}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AllOrders;
