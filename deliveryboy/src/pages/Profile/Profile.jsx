import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import './Profile.css';

const BASE = 'http://localhost:4000';

const Profile = ({ token }) => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({});
  const [imgFile, setImgFile] = useState(null);
  const [imgPreview, setImgPreview] = useState(null);

  useEffect(() => {
    axios.get(`${BASE}/api/delivery/me`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => setProfile(res.data.deliveryBoy))
      .catch(() => toast.error('Failed to load profile'))
      .finally(() => setLoading(false));
  }, [token]);

  const startEdit = () => {
    setForm({
      name: profile.name || '',
      phone: profile.phone || '',
      workingArea: profile.workingArea || '',
      bikeModel: profile.bikeModel || '',
      bikeNumber: profile.bikeNumber || '',
      bikeCC: profile.bikeCC || '',
    });
    setImgFile(null);
    setImgPreview(null);
    setEditing(true);
  };

  const handleImgChange = e => {
    const file = e.target.files[0];
    if (!file) return;
    setImgFile(file);
    const reader = new FileReader();
    reader.onload = ev => setImgPreview(ev.target.result);
    reader.readAsDataURL(file);
  };

  const handleSave = async e => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('name', form.name);
      fd.append('phone', form.phone);
      fd.append('workingArea', form.workingArea);
      fd.append('bikeModel', form.bikeModel);
      fd.append('bikeNumber', form.bikeNumber);
      fd.append('bikeCC', form.bikeCC);
      if (imgFile) fd.append('profileImage', imgFile);

      const res = await axios.put(`${BASE}/api/delivery/me`, fd, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProfile(res.data.deliveryBoy);
      toast.success('Profile updated!');
      setEditing(false);
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Update failed';
      console.error('Profile update error:', err.response?.data || err.message);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="dp-loading">Loading profile...</div>;
  if (!profile) return <div className="dp-loading">Failed to load profile</div>;

  const photoSrc = imgPreview
    || (profile.profileImage ? `${BASE}/images/${profile.profileImage}` : null);

  return (
    <div className="dp-page">
      <div className="dp-card">

        {/* ── HERO ── */}
        <div className="dp-hero">
          <div className="dp-avatar-wrap">
            {photoSrc
              ? <img src={photoSrc} alt="profile" className="dp-avatar-img" />
              : <div className="dp-avatar">{(profile.name || 'D')[0].toUpperCase()}</div>
            }
            {editing && (
              <label className="dp-cam-btn" title="Change photo">
                <span>+</span>
                <input type="file" accept="image/*" onChange={handleImgChange} hidden />
              </label>
            )}
          </div>

          <div className="dp-hero-info">
            <h2 className="dp-name">{profile.name}</h2>
            <p className="dp-email">{profile.email}</p>
            <span className={`dp-pill ${profile.isAvailable ? 'online' : 'offline'}`}>
              {profile.isAvailable ? 'Online' : 'Offline'}
            </span>
          </div>

          {!editing && (
            <button className="dp-edit-btn" onClick={startEdit}>Edit Profile</button>
          )}
        </div>

        {/* ── VIEW MODE ── */}
        {!editing && (
          <div className="dp-details">
            <p className="dp-sec-title">Personal Details</p>
            <div className="dp-grid">
              <div className="dp-item"><small>Phone</small><p>{profile.phone}</p></div>
              <div className="dp-item"><small>Age</small><p>{profile.age}</p></div>
              <div className="dp-item"><small>Working Area</small><p>{profile.workingArea}</p></div>
              <div className="dp-item"><small>License No.</small><p>{profile.licenseNumber}</p></div>
            </div>

            <p className="dp-sec-title" style={{ marginTop: 20 }}>Vehicle Details</p>
            <div className="dp-grid">
              <div className="dp-item"><small>Bike Model</small><p>{profile.bikeModel}</p></div>
              <div className="dp-item"><small>Bike Number</small><p>{profile.bikeNumber}</p></div>
              <div className="dp-item"><small>Engine CC</small><p>{profile.bikeCC || '—'}</p></div>
            </div>

            <p className="dp-sec-title" style={{ marginTop: 20 }}>Stats</p>
            <div className="dp-stats">
              <div className="dp-stat"><p>{profile.totalDeliveries}</p><small>Total Deliveries</small></div>
              <div className="dp-stat"><p style={{ textTransform: 'capitalize' }}>{profile.status}</p><small>Account Status</small></div>
              <div className="dp-stat">
                <p>{new Date(profile.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                <small>Member Since</small>
              </div>
            </div>
          </div>
        )}

        {/* ── EDIT MODE ── */}
        {editing && (
          <form onSubmit={handleSave} className="dp-edit-form">
            <p className="dp-sec-title">Edit Profile</p>
            <div className="dp-form-grid">
              {[
                { key: 'name',        label: 'Full Name',    ph: 'Your full name' },
                { key: 'phone',       label: 'Phone',        ph: '+91 XXXXX XXXXX' },
                { key: 'workingArea', label: 'Working Area', ph: 'City / Locality' },
                { key: 'bikeModel',   label: 'Bike Model',   ph: 'e.g. Honda Activa' },
                { key: 'bikeNumber',  label: 'Bike Number',  ph: 'e.g. MH12AB1234' },
                { key: 'bikeCC',      label: 'Engine CC',    ph: 'e.g. 110cc' },
              ].map(({ key, label, ph }) => (
                <div className="dp-field" key={key}>
                  <label>{label}</label>
                  <input
                    value={form[key]}
                    onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
                    placeholder={ph}
                  />
                </div>
              ))}
            </div>
            <div className="dp-actions">
              <button type="button" className="dp-btn-ghost" onClick={() => setEditing(false)}>Cancel</button>
              <button type="submit" className="dp-btn-primary" disabled={saving}>
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
};

export default Profile;
