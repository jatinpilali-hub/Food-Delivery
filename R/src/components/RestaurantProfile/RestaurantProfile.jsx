import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import './RestaurantProfile.css';

const URL = 'http://localhost:4000';

const Stars = ({ value }) => (
  <span className="rp-stars">
    {[1,2,3,4,5].map(s => (
      <span key={s} className={s <= Math.round(value) ? 'rp-star filled' : 'rp-star'}>★</span>
    ))}
  </span>
);

const RestaurantProfile = ({ token, onClose }) => {
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving]   = useState(false);
  const [form, setForm]       = useState({});
  const [imgFile, setImgFile] = useState(null);
  const [imgPreview, setImgPreview] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await axios.get(`${URL}/api/restaurants/me`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setData(res.data.restaurant);
      } catch { /* silent */ }
      finally { setLoading(false); }
    };
    load();
    const onKey = e => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [token]);

  const startEdit = () => {
    setForm({
      name: data.name,
      ownerName: data.ownerName,
      phone: data.phone,
      address: data.address,
      cuisineType: data.cuisineType,
    });
    setImgFile(null);
    setImgPreview(null);
    setEditing(true);
  };

  const handleImgChange = e => {
    const file = e.target.files[0];
    if (!file) return;
    setImgFile(file);
    setImgPreview(URL.createObjectURL(file));
  };

  const handleSave = async e => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (imgFile) fd.append('image', imgFile);

      const res = await axios.put(`${URL}/api/restaurants/me`, fd, {
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' }
      });
      setData(res.data.restaurant);
      toast.success('Profile updated!');
      setEditing(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally { setSaving(false); }
  };

  const heroSrc = imgPreview
    || (data?.image ? `${URL}/images/${data.image}` : null);

  return (
    <div className="rp-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="rp-modal">
        <button className="rp-close" onClick={onClose}>✕</button>

        {loading ? (
          <div className="rp-loading">⏳ Loading...</div>
        ) : !data ? (
          <div className="rp-loading">❌ Failed to load profile</div>
        ) : (
          <>
            {/* Hero */}
            <div className="rp-hero">
              {heroSrc
                ? <img src={heroSrc} alt={data.name} className="rp-hero-img" />
                : <div className="rp-hero-fallback">🏪</div>
              }
              <div className="rp-hero-overlay">
                <span className={`rp-status-badge rp-status-${data.status}`}>{data.status}</span>
              </div>
              {editing && (
                <label className="rp-img-change-btn">
                  📷 Change Photo
                  <input type="file" accept="image/*" onChange={handleImgChange} hidden />
                </label>
              )}
            </div>

            {/* Body */}
            <div className="rp-body">
              {!editing ? (
                /* ── VIEW MODE ── */
                <>
                  <div className="rp-header-row">
                    <div>
                      <h2 className="rp-name">{data.name}</h2>
                      <p className="rp-cuisine">🍴 {data.cuisineType}</p>
                    </div>
                    <button className="rp-edit-btn" onClick={startEdit}>✏️ Update</button>
                  </div>

                  {data.avgRating > 0 && (
                    <div className="rp-rating-row">
                      <Stars value={data.avgRating} />
                      <span className="rp-avg">{data.avgRating.toFixed(1)}</span>
                      <span className="rp-count">({data.ratings?.length || 0} reviews)</span>
                    </div>
                  )}

                  <div className="rp-details">
                    {[
                      { icon: '👤', label: 'Owner',        val: data.ownerName },
                      { icon: '📞', label: 'Phone',         val: data.phone },
                      { icon: '✉️', label: 'Email',         val: data.email },
                      { icon: '📍', label: 'Address',       val: data.address },
                      { icon: '🪪', label: 'License',       val: data.licenseNumber },
                      { icon: '📅', label: 'Member Since',  val: new Date(data.createdAt).toLocaleDateString('en-IN', { day:'numeric', month:'long', year:'numeric' }) },
                    ].map(({ icon, label, val }) => (
                      <div className="rp-detail-item" key={label}>
                        <span>{icon}</span>
                        <div><small>{label}</small><p>{val}</p></div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                /* ── EDIT MODE ── */
                <form onSubmit={handleSave} className="rp-edit-form">
                  <h3 className="rp-edit-title">✏️ Update Profile</h3>

                  {[
                    { key: 'name',        label: 'Restaurant Name', placeholder: 'e.g. Hot & Fresh' },
                    { key: 'ownerName',   label: 'Owner Name',      placeholder: 'Full name' },
                    { key: 'phone',       label: 'Phone',           placeholder: '+91 XXXXX XXXXX' },
                    { key: 'cuisineType', label: 'Cuisine Type',    placeholder: 'e.g. North Indian' },
                    { key: 'address',     label: 'Address',         placeholder: 'Full address', textarea: true },
                  ].map(({ key, label, placeholder, textarea }) => (
                    <div className="rp-field" key={key}>
                      <label>{label}</label>
                      {textarea
                        ? <textarea value={form[key] || ''} onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))} placeholder={placeholder} rows={3} />
                        : <input value={form[key] || ''} onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))} placeholder={placeholder} />
                      }
                    </div>
                  ))}

                  <div className="rp-edit-actions">
                    <button type="button" className="rp-btn-ghost" onClick={() => setEditing(false)}>Cancel</button>
                    <button type="submit" className="rp-btn-primary" disabled={saving}>
                      {saving ? 'Saving...' : '💾 Save Changes'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default RestaurantProfile;
