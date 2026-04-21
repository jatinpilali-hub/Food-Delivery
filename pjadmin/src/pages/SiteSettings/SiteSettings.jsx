import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import './SiteSettings.css';

const URL = 'http://localhost:4000';

const SiteSettings = ({ token }) => {
  const headers = { Authorization: `Bearer ${token}` };
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);

  // Hero form state
  const [heroTitle, setHeroTitle]           = useState('');
  const [heroSubtitle, setHeroSubtitle]     = useState('');
  const [heroButtonText, setHeroButtonText] = useState('');
  const [heroImageFile, setHeroImageFile]   = useState(null);
  const [heroPreview, setHeroPreview]       = useState(null);
  const [savingHero, setSavingHero]         = useState(false);

  // Extra category form
  const [catName, setCatName]   = useState('');
  const [catImage, setCatImage] = useState(null);
  const [addingCat, setAddingCat] = useState(false);

  const load = async () => {
    try {
      const res = await axios.get(`${URL}/api/pjadmin/site-settings`);
      const s = res.data.settings;
      setSettings(s);
      setHeroTitle(s.heroTitle || '');
      setHeroSubtitle(s.heroSubtitle || '');
      setHeroButtonText(s.heroButtonText || '');
    } catch { toast.error('Failed to load settings'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleHeroImageChange = e => {
    const file = e.target.files[0];
    if (!file) return;
    setHeroImageFile(file);
    const reader = new FileReader();
    reader.onload = ev => setHeroPreview(ev.target.result);
    reader.readAsDataURL(file);
  };

  const saveHero = async e => {
    e.preventDefault();
    setSavingHero(true);
    try {
      const fd = new FormData();
      fd.append('heroTitle', heroTitle);
      fd.append('heroSubtitle', heroSubtitle);
      fd.append('heroButtonText', heroButtonText);
      if (heroImageFile) fd.append('heroImage', heroImageFile);

      const res = await axios.put(`${URL}/api/pjadmin/site-settings/hero`, fd, { headers });
      setSettings(res.data.settings);
      setHeroImageFile(null);
      setHeroPreview(null);
      toast.success('Hero section saved!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally { setSavingHero(false); }
  };

  const addCategory = async e => {
    e.preventDefault();
    if (!catName.trim()) return toast.error('Category name required');
    setAddingCat(true);
    try {
      const fd = new FormData();
      fd.append('name', catName);
      if (catImage) fd.append('image', catImage);

      const res = await axios.post(`${URL}/api/pjadmin/site-settings/categories`, fd, { headers });
      setSettings(res.data.settings);
      setCatName(''); setCatImage(null);
      document.getElementById('cat-image-input').value = '';
      toast.success('Category added!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally { setAddingCat(false); }
  };

  const deleteCategory = async id => {
    if (!window.confirm('Remove this category?')) return;
    try {
      const res = await axios.delete(`${URL}/api/pjadmin/site-settings/categories/${id}`, { headers });
      setSettings(res.data.settings);
      toast.success('Category removed');
    } catch { toast.error('Failed'); }
  };

  if (loading) return <div className="ss-loading">Loading settings...</div>;

  const heroImgSrc = heroPreview
    || (settings?.heroImage ? `${URL}/images/${settings.heroImage}` : null);

  return (
    <div className="ss-page">
      <h2 className="ss-title">Site Settings</h2>

      {/* ── Hero Section ── */}
      <div className="ss-card">
        <div className="ss-card-header">
          <span className="ss-card-icon">🖼️</span>
          <h3>Hero Section</h3>
        </div>
        <p className="ss-card-desc">Controls the banner on the customer home page.</p>

        <form onSubmit={saveHero} className="ss-form">
          <div className="ss-field">
            <label>Title</label>
            <input value={heroTitle} onChange={e => setHeroTitle(e.target.value)} placeholder="Order your favorite food here" />
          </div>
          <div className="ss-field">
            <label>Subtitle</label>
            <textarea value={heroSubtitle} onChange={e => setHeroSubtitle(e.target.value)} rows={3} placeholder="Describe your platform..." />
          </div>
          <div className="ss-field">
            <label>Button Text</label>
            <input value={heroButtonText} onChange={e => setHeroButtonText(e.target.value)} placeholder="View menu" />
          </div>
          <div className="ss-field">
            <label>Background Image</label>
            {heroImgSrc && (
              <img src={heroImgSrc} alt="Hero preview" className="ss-img-preview" />
            )}
            <input id="hero-image-input" type="file" accept="image/*" onChange={handleHeroImageChange} />
            <small className="ss-hint">Recommended: wide landscape image (1200×400px or similar)</small>
          </div>
          <button type="submit" className="ss-save-btn" disabled={savingHero}>
            {savingHero ? 'Saving...' : '💾 Save Hero'}
          </button>
        </form>
      </div>

      {/* ── Extra Categories ── */}
      <div className="ss-card">
        <div className="ss-card-header">
          <span className="ss-card-icon">🏷️</span>
          <h3>Extra Categories</h3>
        </div>
        <p className="ss-card-desc">These are added on top of the default 8 categories on the customer app.</p>

        <form onSubmit={addCategory} className="ss-cat-form">
          <input
            value={catName}
            onChange={e => setCatName(e.target.value)}
            placeholder="Category name (e.g. Biryani)"
            className="ss-cat-input"
          />
          <input id="cat-image-input" type="file" accept="image/*"
            onChange={e => setCatImage(e.target.files[0])} className="ss-cat-file" />
          <button type="submit" className="ss-add-btn" disabled={addingCat}>
            {addingCat ? 'Adding...' : '+ Add'}
          </button>
        </form>

        <div className="ss-cat-list">
          {(!settings?.extraCategories || settings.extraCategories.length === 0) ? (
            <p className="ss-empty">No extra categories added yet.</p>
          ) : (
            settings.extraCategories.map(cat => (
              <div key={cat._id} className="ss-cat-row">
                <div className="ss-cat-avatar">
                  {cat.image
                    ? <img src={`${URL}/images/${cat.image}`} alt={cat.name} />
                    : <span>{cat.name[0]?.toUpperCase()}</span>
                  }
                </div>
                <p className="ss-cat-name">{cat.name}</p>
                <button className="ss-cat-del" onClick={() => deleteCategory(cat._id)}>🗑️</button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default SiteSettings;
