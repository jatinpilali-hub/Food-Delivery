import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Restaurant from '../models/Restaurant.js';
import Notification from '../models/Notification.js';
import AdminReport from '../models/AdminReport.js';
import upload from '../middleware/upload.js';

const router = express.Router();

// Middleware: verify restaurant JWT
const restaurantAuth = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'No token' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role !== 'restaurant') return res.status(403).json({ message: 'Forbidden' });
    req.restaurantId = decoded.restaurantId;
    next();
  } catch { res.status(401).json({ message: 'Invalid token' }); }
};

// POST /api/restaurants/register
router.post('/register', (req, res, next) => {
  upload.single('image')(req, res, err => {
    if (err && err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ message: 'Image too large. Maximum size is 20MB.' });
    }
    if (err) return res.status(400).json({ message: err.message });
    next();
  });
}, async (req, res) => {
  try {
    const { name, ownerName, email, phone, address, cuisineType, licenseNumber, password } = req.body;
    if (!name || !ownerName || !email || !phone || !address || !cuisineType || !licenseNumber || !password) {
      return res.status(400).json({ message: 'All fields are required' });
    }
    const exists = await Restaurant.findOne({ email: email.toLowerCase() });
    if (exists) return res.status(400).json({ message: 'Email already registered' });

    const restaurant = await Restaurant.create({
      name, ownerName, email, phone, address, cuisineType, licenseNumber, password,
      image: req.file ? req.file.filename : ''
    });
    res.status(201).json({ success: true, message: 'Registration submitted. Awaiting admin approval.', id: restaurant._id });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/restaurants/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const restaurant = await Restaurant.findOne({ email: email.toLowerCase() });
    if (!restaurant) return res.status(401).json({ message: 'Invalid credentials' });
    if (restaurant.status !== 'approved') {
      return res.status(403).json({ message: `Account ${restaurant.status}. ${restaurant.rejectionReason || 'Awaiting admin approval.'}` });
    }
    const match = await bcrypt.compare(password, restaurant.password);
    if (!match) return res.status(401).json({ message: 'Invalid credentials' });

    const token = jwt.sign(
      { restaurantId: restaurant._id, role: 'restaurant' },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );
    res.json({ success: true, token, restaurant: { id: restaurant._id, name: restaurant.name, email: restaurant.email, image: restaurant.image } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/restaurants/me
router.get('/me', restaurantAuth, async (req, res) => {
  try {
    const r = await Restaurant.findById(req.restaurantId).select('-password');
    if (!r) return res.status(404).json({ message: 'Not found' });
    res.json({ restaurant: r });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/restaurants/me — update own profile (name, phone, address, cuisineType, image)
router.put('/me', restaurantAuth, (req, res, next) => {
  upload.single('image')(req, res, err => {
    if (err && err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ message: 'Image too large. Maximum size is 20MB.' });
    }
    if (err) return res.status(400).json({ message: err.message });
    next();
  });
}, async (req, res) => {
  try {
    const r = await Restaurant.findById(req.restaurantId);
    if (!r) return res.status(404).json({ message: 'Not found' });

    const { name, ownerName, phone, address, cuisineType } = req.body;
    if (name) r.name = name;
    if (ownerName) r.ownerName = ownerName;
    if (phone) r.phone = phone;
    if (address) r.address = address;
    if (cuisineType) r.cuisineType = cuisineType;
    if (req.file) r.image = req.file.filename;

    await r.save();
    const updated = r.toObject();
    delete updated.password;
    res.json({ success: true, restaurant: updated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/restaurants/public — all approved restaurants (for home page)
router.get('/public', async (req, res) => {
  try {
    const restaurants = await Restaurant.find({ status: 'approved' })
      .select('-password -licenseNumber -paymentSessionId')
      .sort({ avgRating: -1 });
    res.json({ restaurants });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/restaurants/:id/public — single restaurant public profile
router.get('/:id/public', async (req, res) => {
  try {
    const r = await Restaurant.findById(req.params.id).select('-password -licenseNumber');
    if (!r || r.status !== 'approved') return res.status(404).json({ message: 'Not found' });
    res.json({ restaurant: r });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/restaurants/:id/rate — customer rates a restaurant
router.post('/:id/rate', async (req, res) => {
  try {
    const { userId, rating, review } = req.body;
    if (!rating || rating < 1 || rating > 5) return res.status(400).json({ message: 'Rating must be 1-5' });
    const r = await Restaurant.findById(req.params.id);
    if (!r) return res.status(404).json({ message: 'Not found' });

    const idx = r.ratings.findIndex(x => x.userId?.toString() === userId);
    if (idx >= 0) {
      r.ratings[idx].rating = rating;
      r.ratings[idx].review = review || '';
    } else {
      r.ratings.push({ userId, rating, review: review || '' });
    }
    const total = r.ratings.reduce((s, x) => s + x.rating, 0);
    r.avgRating = parseFloat((total / r.ratings.length).toFixed(1));
    await r.save();
    res.json({ success: true, avgRating: r.avgRating });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/restaurants/notifications — restaurant's notifications
router.get('/notifications', restaurantAuth, async (req, res) => {
  try {
    const notes = await Notification.find({ recipientId: req.restaurantId, recipientType: 'restaurant' }).sort({ createdAt: -1 });
    res.json({ notifications: notes });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/restaurants/report-to-admin — restaurant sends message to PJ Admin
router.post('/report-to-admin', restaurantAuth, async (req, res) => {
  try {
    const { title, message, type, orderId } = req.body;
    if (!title || !message) return res.status(400).json({ message: 'Title and message required' });

    const r = await Restaurant.findById(req.restaurantId).select('name phone');
    if (!r) return res.status(404).json({ message: 'Restaurant not found' });

    const report = await AdminReport.create({
      fromId: req.restaurantId,
      fromType: 'restaurant',
      fromName: r.name,
      fromPhone: r.phone || '',
      title, message,
      type: type || 'general',
      orderId: orderId || null
    });

    res.json({ success: true, message: 'Report sent to PJ Admin', report });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
