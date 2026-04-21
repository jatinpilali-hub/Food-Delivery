import mongoose from 'mongoose';

const siteSettingsSchema = new mongoose.Schema({
  // Hero section
  heroTitle:    { type: String, default: 'Order your favorite food here' },
  heroSubtitle: { type: String, default: 'Choose from a diverse menu featuring a delectable array of dishes crafted with the finest ingredients.' },
  heroButtonText: { type: String, default: 'View menu' },
  heroImage:    { type: String, default: '' },
  // Extra categories (added on top of default 8)
  extraCategories: [{
    name:  { type: String, required: true },
    image: { type: String, default: '' }
  }]
}, { timestamps: true });

export default mongoose.model('SiteSettings', siteSettingsSchema);
