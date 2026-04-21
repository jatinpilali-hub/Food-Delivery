import React, { useEffect, useState } from 'react';
import './List.css';
import axios from 'axios';
import { toast } from 'react-toastify';
import { url } from '../../assets/assets';

const List = ({ token }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editProduct, setEditProduct] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [editImage, setEditImage] = useState(null);
  const [saving, setSaving] = useState(false);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${url}/api/products`);
      if (res.data.success) setProducts(res.data.products);
    } catch {
      toast.error('Failed to fetch products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProducts(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      const res = await axios.delete(`${url}/api/products/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data.success) {
        toast.success('Product deleted');
        setProducts((prev) => prev.filter((p) => p._id !== id));
      }
    } catch {
      toast.error('Failed to delete product');
    }
  };

  const openEdit = (product) => {
    setEditProduct(product);
    setEditForm({
      name: product.name,
      description: product.description,
      price: product.price,
      category: product.category,
    });
    setEditImage(null);
  };

  const handleEditSave = async (e) => {
    e.preventDefault();
    const data = new FormData();
    data.append('name', editForm.name);
    data.append('description', editForm.description);
    data.append('price', editForm.price);
    data.append('category', editForm.category);
    if (editImage) data.append('image', editImage);

    setSaving(true);
    try {
      const res = await axios.put(`${url}/api/products/${editProduct._id}`, data, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data.success) {
        toast.success('Product updated');
        setEditProduct(null);
        fetchProducts();
      }
    } catch {
      toast.error('Failed to update product');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="list">
      <h2 className="page-title">Product List</h2>

      {loading ? (
        <div className="loading">Loading products...</div>
      ) : products.length === 0 ? (
        <div className="empty">No products found. Add some products first.</div>
      ) : (
        <div className="list-table">
          <div className="list-table-header">
            <span>Image</span>
            <span>Name</span>
            <span>Category</span>
            <span>Price</span>
            <span>Actions</span>
          </div>
          {products.map((product) => (
            <div key={product._id} className="list-table-row">
              <img src={`${url}/images/${product.image}`} alt={product.name} />
              <span>{product.name}</span>
              <span className="category-badge">{product.category}</span>
              <span>${product.price.toFixed(2)}</span>
              <div className="action-btns">
                <button className="edit-btn" onClick={() => openEdit(product)}>Edit</button>
                <button className="delete-btn" onClick={() => handleDelete(product._id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit Modal */}
      {editProduct && (
        <div className="modal-overlay" onClick={() => setEditProduct(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Edit Product</h3>
            <form onSubmit={handleEditSave}>
              <div className="form-group">
                <label>Name</label>
                <input
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  rows={3}
                  value={editForm.description}
                  onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                  required
                />
              </div>
              <div className="modal-row">
                <div className="form-group">
                  <label>Category</label>
                  <input
                    value={editForm.category}
                    onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Price ($)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={editForm.price}
                    onChange={(e) => setEditForm({ ...editForm, price: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="form-group">
                <label>New Image (optional)</label>
                <input type="file" accept="image/*" onChange={(e) => setEditImage(e.target.files[0])} />
              </div>
              <div className="modal-actions">
                <button type="button" className="cancel-btn" onClick={() => setEditProduct(null)}>Cancel</button>
                <button type="submit" className="save-btn" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default List;
