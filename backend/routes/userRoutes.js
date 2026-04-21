import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import adminAuth from '../middleware/authMiddleware.js';
import upload from '../middleware/upload.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// Middleware to verify user JWT (reuse same logic as adminAuth but for users)
const userAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'No token provided' });
  }
  try {
    const decoded = jwt.verify(authHeader.split(' ')[1], process.env.JWT_SECRET);
    req.userId = decoded.id;
    next();
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid token' });
  }
};

// POST /api/user/register
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  try {
    if (await User.findOne({ email })) {
      return res.status(400).json({ success: false, message: 'User already exists' });
    }
    const user = await User.create({ name, email, password });
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({
      success: true, token,
      user: { id: user._id, name: user.name, email: user.email, profilePicture: user.profilePicture },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/user/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({
      success: true, token,
      user: { id: user._id, name: user.name, email: user.email, profilePicture: user.profilePicture, phone: user.phone || '', address: user.address || '' },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/user/profile - get current user profile
router.get('/profile', userAuth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// PUT /api/user/profile - update name, phone, address
router.put('/profile', userAuth, async (req, res) => {
  try {
    const { name, phone, address } = req.body;
    const update = {};
    if (name)    update.name    = name;
    if (phone !== undefined)   update.phone   = phone;
    if (address !== undefined) update.address = address;

    const user = await User.findByIdAndUpdate(req.userId, update, { new: true }).select('-password');
    res.json({
      success: true,
      user: { id: user._id, name: user.name, email: user.email, profilePicture: user.profilePicture, phone: user.phone, address: user.address },
      message: 'Profile updated',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/user/profile/picture - upload profile picture
router.post('/profile/picture', userAuth, upload.single('profilePicture'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No image uploaded' });

    const user = await User.findById(req.userId);

    // Delete old profile picture if exists
    if (user.profilePicture) {
      const oldPath = path.join(__dirname, '../uploads', user.profilePicture);
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }

    user.profilePicture = req.file.filename;
    await user.save();

    res.json({
      success: true,
      profilePicture: user.profilePicture,
      user: { id: user._id, name: user.name, email: user.email, profilePicture: user.profilePicture },
      message: 'Profile picture updated',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
