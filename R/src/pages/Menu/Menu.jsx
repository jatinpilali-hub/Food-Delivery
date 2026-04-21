import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import './Menu.css';

const URL = 'http://localhost:4000';
const CATEGORIES = ['Salad','Rolls','Deserts','Sandwich','Cake','Pure Veg','Pasta','Noodles'];

const VEG_DOT = ({ type }) => (
  <span className={`r-food-dot r-food-dot-${type}`} title={type === 'veg' ? 'Veg' : type === 'nonveg' ? 'Non-Veg' : 'Egg'}>
    <span />
  </span>
);

const Menu = ({ token }) => {
  const [products, setProducts]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [form, setForm] = useState({ name:'', description:'', price:'', category:'Salad', foodType:'veg' });
  const [image, setImage]         = useState(null);
  const [adding, setAdding]       = useState(false);
  const [editModal, setEditModal] = useState(null); // product being edited
  const [editForm, setEditForm]   = useState({});
  const [saving, setSaving]       = useState(false);

  const headers = { Authorization: `Bearer ${token}` };

  const fetchProducts = async () => {
    try {
      const res = await axios.get(`${URL}/api/products/mine`, { headers });
      setProducts(res.data.products || []);
    } catch (err) {
      console.error('[Menu] fetch error:', err.response?.data || err.message);
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchProducts(); }, [token]);

  // ── Add item ──
  const handleAdd = async e => {
    e.preventDefault();
    if (!image) return toast.error('Please select an image');
    setAdding(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      fd.append('image', image);
      await axios.post(`${URL}/api/products`, fd, { headers });
      toast.success('Item added!');
      setForm({ name:'', description:'', price:'', category:'Salad', foodType:'veg' });
      setImage(null);
      // reset file input
      document.getElementById('menu-image-input').value = '';
      fetchProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add item');
    } finally { setAdding(false); }
  };

  // ── Delete item ──
  const handleDelete = async id => {
    if (!window.confirm('Delete this item?')) return;
    try {
      await axios.delete(`${URL}/api/products/${id}`, { headers });
      toast.success('Deleted');
      fetchProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  // ── Open edit modal ──
  const openEdit = p => {
    setEditModal(p);
    setEditForm({ name: p.name, description: p.description, price: p.price, category: p.category, foodType: p.foodType || 'veg' });
  };

  // ── Save edit ──
  const handleSave = async e => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(editForm).forEach(([k, v]) => fd.append(k, v));
      await axios.put(`${URL}/api/products/${editModal._id}`, fd, { headers });
      toast.success('Updated!');
      setEditModal(null);
      fetchProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally { setSaving(false); }
  };

  return (
    <div className="r-menu">
      <h2 className="r-page-title">Menu Items</h2>
      <div className="r-menu-layout">

        {/* ── Add form ── */}
        <div className="r-add-card">
          <h3>Add New Item</h3>
          <form onSubmit={handleAdd} className="r-add-form">
            <div className="r-field">
              <label>Name</label>
              <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required />
            </div>
            <div className="r-field">
              <label>Description</label>
              <textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} rows={3} required />
            </div>
            <div className="r-form-row">
              <div className="r-field">
                <label>Price (₹)</label>
                <input type="number" value={form.price} onChange={e => setForm(p => ({ ...p, price: e.target.value }))} required />
              </div>
              <div className="r-field">
                <label>Category</label>
                <select value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))}>
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div className="r-field">
              <label>Food Type</label>
              <div className="r-food-type-row">
                {[{v:'veg',l:'🟢 Veg'},{v:'nonveg',l:'🔴 Non-Veg'},{v:'egg',l:'🟡 Egg'}].map(({v,l}) => (
                  <label key={v} className={`r-food-type-btn ${form.foodType === v ? 'active-'+v : ''}`}>
                    <input type="radio" name="foodType-add" value={v} checked={form.foodType === v}
                      onChange={() => setForm(p => ({ ...p, foodType: v }))} hidden />
                    {l}
                  </label>
                ))}
              </div>
            </div>
            <div className="r-field">
              <label>Image</label>
              <input id="menu-image-input" type="file" accept="image/*" onChange={e => setImage(e.target.files[0])} required />
            </div>
            <button type="submit" className="r-submit-btn" disabled={adding}>
              {adding ? 'Adding...' : '+ Add Item'}
            </button>
          </form>
        </div>

        {/* ── Product list ── */}
        <div className="r-product-list">
          <h3>Your Menu ({products.length} items)</h3>
          {loading ? (
            <p className="r-loading">Loading...</p>
          ) : products.length === 0 ? (
            <div className="r-empty-menu">
              <span>🍽️</span>
              <p>No items yet. Add your first menu item!</p>
            </div>
          ) : (
            products.map(p => (
              <div key={p._id} className="r-product-row">
                <img src={`${URL}/images/${p.image}`} alt={p.name} />
                <div className="r-product-info">
                  <div className="r-product-name-row">
                    <VEG_DOT type={p.foodType || 'veg'} />
                    <p className="r-product-name">{p.name}</p>
                  </div>
                  <p className="r-product-cat">{p.category}</p>
                  <p className="r-product-price">₹{p.price}</p>
                  {p.description && <p className="r-product-desc">{p.description.slice(0, 60)}{p.description.length > 60 ? '...' : ''}</p>}
                </div>
                <div className="r-product-actions">
                  <button className="r-edit-btn" onClick={() => openEdit(p)}>✏️ Edit</button>
                  <button className="r-delete-btn" onClick={() => handleDelete(p._id)}>🗑️ Delete</button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* ── Edit Modal ── */}
      {editModal && (
        <div className="r-modal-overlay" onClick={() => setEditModal(null)}>
          <div className="r-modal" onClick={e => e.stopPropagation()}>
            <h3>✏️ Edit Item</h3>
            <form onSubmit={handleSave} className="r-add-form">
              <div className="r-field">
                <label>Name</label>
                <input value={editForm.name} onChange={e => setEditForm(p => ({ ...p, name: e.target.value }))} required />
              </div>
              <div className="r-field">
                <label>Description</label>
                <textarea value={editForm.description} onChange={e => setEditForm(p => ({ ...p, description: e.target.value }))} rows={3} />
              </div>
              <div className="r-form-row">
                <div className="r-field">
                  <label>Price (₹)</label>
                  <input type="number" value={editForm.price} onChange={e => setEditForm(p => ({ ...p, price: e.target.value }))} required />
                </div>
                <div className="r-field">
                  <label>Category</label>
                  <select value={editForm.category} onChange={e => setEditForm(p => ({ ...p, category: e.target.value }))}>
                    {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div className="r-field">
                <label>Food Type</label>
                <div className="r-food-type-row">
                  {[{v:'veg',l:'🟢 Veg'},{v:'nonveg',l:'🔴 Non-Veg'},{v:'egg',l:'🟡 Egg'}].map(({v,l}) => (
                    <label key={v} className={`r-food-type-btn ${editForm.foodType === v ? 'active-'+v : ''}`}>
                      <input type="radio" name="foodType-edit" value={v} checked={editForm.foodType === v}
                        onChange={() => setEditForm(p => ({ ...p, foodType: v }))} hidden />
                      {l}
                    </label>
                  ))}
                </div>
              </div>
              <div className="r-modal-actions">
                <button type="button" className="r-cancel-btn" onClick={() => setEditModal(null)}>Cancel</button>
                <button type="submit" className="r-submit-btn" disabled={saving}>
                  {saving ? 'Saving...' : '💾 Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Menu;
