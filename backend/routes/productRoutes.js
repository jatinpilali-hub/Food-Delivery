import express from 'express';
import jwt from 'jsonwebtoken';
import Product from '../models/Product.js';
import Restaurant from '../models/Restaurant.js';
import adminAuth from '../middleware/authMiddleware.js';
import upload from '../middleware/upload.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const router = express.Router();

// ─────────────────────────────────────────────
// HELPER: extract restaurantId from JWT token
// ─────────────────────────────────────────────
const getRestaurantIdFromToken = (req) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return null;
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return decoded.role === 'restaurant' ? decoded.restaurantId?.toString() : null;
  } catch {
    return null;
  }
};

// ─────────────────────────────────────────────
// GET /api/products
// Public — returns all products, or filtered by ?restaurantId=
// ─────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const { restaurantId } = req.query;
    const filter = restaurantId ? { restaurantId } : {};
    const products = await Product.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, products });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─────────────────────────────────────────────
// GET /api/products/mine
// Restaurant auth — returns ONLY this restaurant's products
// Uses JWT token to identify the restaurant (no ID needed in URL)
// ─────────────────────────────────────────────
router.get('/mine', async (req, res) => {
  try {
    const restaurantId = getRestaurantIdFromToken(req);
    if (!restaurantId) {
      return res.status(401).json({ success: false, message: 'Invalid or missing restaurant token' });
    }
    console.log('[/mine] Fetching products for restaurantId:', restaurantId);
    const products = await Product.find({ restaurantId }).sort({ createdAt: -1 });
    console.log('[/mine] Found:', products.length, 'products');
    res.json({ success: true, products });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─────────────────────────────────────────────
// POST /api/products/:id/rate
// Must be BEFORE /:id to avoid route conflict
// ─────────────────────────────────────────────
router.post('/:id/rate', async (req, res) => {
  try {
    const { userId, userName, rating, review } = req.body;
    if (!userId || !rating) {
      return res.status(400).json({ success: false, message: 'userId and rating required' });
    }
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    product.ratings = product.ratings.filter(r => r.userId !== userId);
    product.ratings.push({ userId, userName, rating: Number(rating), review });
    const total = product.ratings.reduce((sum, r) => sum + r.rating, 0);
    product.avgRating = Math.round((total / product.ratings.length) * 10) / 10;
    await product.save();
    res.json({ success: true, avgRating: product.avgRating, ratings: product.ratings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/products/:id — with restaurant info
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    let restaurant = null;
    if (product.restaurantId) {
      const r = await Restaurant.findById(product.restaurantId)
        .select('name avgRating ratings cuisineType address phone email ownerName');
      if (r) {
        restaurant = {
          name: r.name,
          avgRating: r.avgRating || 0,
          totalRatings: r.ratings?.length || 0,
          cuisineType: r.cuisineType,
          address: r.address,
          phone: r.phone,
          email: r.email,
          ownerName: r.ownerName
        };
      }
    }

    res.json({ success: true, product, restaurant });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─────────────────────────────────────────────
// POST /api/products
// Add a product — restaurantId extracted from JWT token automatically
// ─────────────────────────────────────────────
router.post('/', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Product image is required' });
    }

    const { name, description, price, category } = req.body;

    // Always extract restaurantId from token (most reliable)
    const restaurantId = getRestaurantIdFromToken(req);
    console.log('[POST /products] restaurantId from token:', restaurantId);

    const product = new Product({
      name, description,
      price: Number(price),
      category,
      foodType: req.body.foodType || 'veg',
      image: req.file.filename,
      restaurantId: restaurantId || null
    });

    await product.save();
    console.log('[POST /products] Saved product:', product._id, 'restaurantId:', product.restaurantId);
    res.status(201).json({ success: true, product, message: 'Product added successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─────────────────────────────────────────────
// PUT /api/products/:id — restaurant can update only their own product
// ─────────────────────────────────────────────
router.put('/:id', upload.single('image'), async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    // Verify ownership — restaurant can only edit their own products
    const restaurantId = getRestaurantIdFromToken(req);
    if (restaurantId && product.restaurantId?.toString() !== restaurantId) {
      return res.status(403).json({ success: false, message: 'Not authorized to edit this product' });
    }

    if (req.file) {
      const oldPath = path.join(__dirname, '../uploads', product.image);
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      product.image = req.file.filename;
    }

    const { name, description, price, category } = req.body;
    if (name) product.name = name;
    if (description) product.description = description;
    if (price) product.price = Number(price);
    if (category) product.category = category;
    if (req.body.foodType) product.foodType = req.body.foodType;

    await product.save();
    res.json({ success: true, product, message: 'Product updated successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─────────────────────────────────────────────
// DELETE /api/products/:id — restaurant can delete only their own product
// ─────────────────────────────────────────────
router.delete('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    // Verify ownership
    const restaurantId = getRestaurantIdFromToken(req);
    if (restaurantId && product.restaurantId?.toString() !== restaurantId) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this product' });
    }

    const imagePath = path.join(__dirname, '../uploads', product.image);
    if (fs.existsSync(imagePath)) fs.unlinkSync(imagePath);

    await product.deleteOne();
    res.json({ success: true, message: 'Product deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
