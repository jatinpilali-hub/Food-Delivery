import React, { useContext, useRef, useState } from 'react';
import './Profile.css';
import { StoreContext } from '../../context/StoreContext';
import axios from 'axios';
import { toast } from 'react-toastify';
import BackButton from '../../components/BackButton/BackButton';

const Profile = () => {
  const { user, token, url, updateUser } = useContext(StoreContext);
  const [form, setForm] = useState({
    name:    user?.name    || '',
    phone:   user?.phone   || '',
    address: user?.address || '',
  });
  const [saving, setSaving]           = useState(false);
  const [uploadingPic, setUploadingPic] = useState(false);
  const [preview, setPreview]         = useState(null);
  const fileInputRef = useRef(null);

  const profilePicSrc = preview
    || (user?.profilePicture ? `${url}/images/${user.profilePicture}` : null);

  const handlePictureChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => setPreview(ev.target.result);
    reader.readAsDataURL(file);

    const formData = new FormData();
    formData.append('profilePicture', file);
    setUploadingPic(true);
    try {
      const res = await axios.post(`${url}/api/user/profile/picture`, formData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data.success) {
        updateUser(res.data.user);
        setPreview(null);
        toast.success('Profile picture updated');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Upload failed');
      setPreview(null);
    } finally {
      setUploadingPic(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error('Name cannot be empty');
    setSaving(true);
    try {
      const res = await axios.put(
        `${url}/api/user/profile`,
        { name: form.name, phone: form.phone, address: form.address },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data.success) {
        updateUser(res.data.user);
        toast.success('Profile updated!');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="profile-page">
      <div className="profile-card">
        <BackButton />
        <h2>My Profile</h2>

        {/* Avatar */}
        <div className="profile-avatar-section">
          <div className="profile-avatar" onClick={() => fileInputRef.current.click()}>
            {profilePicSrc ? (
              <img src={profilePicSrc} alt="Profile" />
            ) : (
              <div className="profile-avatar-placeholder">
                {user?.name?.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="profile-avatar-overlay">
              {uploadingPic ? <span>Uploading...</span> : <span>Change Photo</span>}
            </div>
          </div>
          <input ref={fileInputRef} type="file" accept="image/*" hidden onChange={handlePictureChange} />
          <p className="profile-avatar-hint">Click photo to change</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSave} className="profile-info">
          <div className="profile-field">
            <label>Email</label>
            <input type="email" value={user?.email || ''} disabled />
          </div>

          <div className="profile-field">
            <label>Full Name</label>
            <input
              type="text"
              value={form.name}
              onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
              placeholder="Enter your full name"
              required
            />
          </div>

          <div className="profile-field">
            <label>Phone Number</label>
            <input
              type="tel"
              value={form.phone}
              onChange={e => setForm(p => ({ ...p, phone: e.target.value }))}
              placeholder="+91 XXXXX XXXXX"
            />
          </div>

          <div className="profile-field">
            <label>Delivery Address</label>
            <textarea
              value={form.address}
              onChange={e => setForm(p => ({ ...p, address: e.target.value }))}
              placeholder="Your default delivery address"
              rows={3}
            />
          </div>

          <button type="submit" className="profile-save-btn" disabled={saving}>
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Profile;
