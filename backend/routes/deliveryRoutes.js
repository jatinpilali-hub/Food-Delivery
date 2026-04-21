import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import DeliveryBoy from '../models/DeliveryBoy.js';
import Order from '../models/Order.js';
import Notification from '../models/Notification.js';
import AdminReport from '../models/AdminReport.js';
import upload from '../middleware/upload.js';

const router = express.Router();

// ── Auth middleware ──
const deliveryAuth = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'No token' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role !== 'delivery') return res.status(403).json({ message: 'Forbidden' });
    req.deliveryBoyId = decoded.deliveryBoyId;
    next();
  } catch { res.status(401).json({ message: 'Invalid token' }); }
};

// ── POST /api/delivery/register ──
router.post('/register', async (req, res) => {
  try {
    const { name, age, phone, email, password, licenseNumber,
            bikeModel, bikeNumber, bikeCC, workingArea } = req.body;

    const required = { name, age, phone, email, password, licenseNumber, bikeModel, bikeNumber, workingArea };
    for (const [k, v] of Object.entries(required)) {
      if (!v) return res.status(400).json({ message: `${k} is required` });
    }
    if (Number(age) < 18) return res.status(400).json({ message: 'Must be at least 18 years old' });

    const exists = await DeliveryBoy.findOne({ email: email.toLowerCase() });
    if (exists) return res.status(400).json({ message: 'Email already registered' });

    const boy = await DeliveryBoy.create({
      name, age: Number(age), phone, email, password,
      licenseNumber, bikeModel, bikeNumber, bikeCC: bikeCC || '',
      workingArea, status: 'pending', isAvailable: false
    });

    res.status(201).json({
      success: true,
      message: 'Application submitted! PJ Admin will review and approve your account.',
      id: boy._id
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── POST /api/delivery/login ──
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const boy = await DeliveryBoy.findOne({ email: email.toLowerCase() });
    if (!boy) return res.status(401).json({ message: 'Invalid credentials' });

    if (boy.status !== 'approved') {
      return res.status(403).json({
        message: boy.status === 'pending'
          ? 'Your application is pending approval by PJ Admin.'
          : `Your application was rejected. ${boy.rejectionReason || ''}`
      });
    }

    const match = await bcrypt.compare(password, boy.password);
    if (!match) return res.status(401).json({ message: 'Invalid credentials' });

    const token = jwt.sign(
      { deliveryBoyId: boy._id, role: 'delivery' },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );
    res.json({
      success: true, token,
      deliveryBoy: {
        id: boy._id, name: boy.name, email: boy.email,
        phone: boy.phone, workingArea: boy.workingArea,
        isAvailable: boy.isAvailable, totalDeliveries: boy.totalDeliveries
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── GET /api/delivery/me ──
router.get('/me', deliveryAuth, async (req, res) => {
  try {
    const boy = await DeliveryBoy.findById(req.deliveryBoyId).select('-password');
    if (!boy) return res.status(404).json({ message: 'Not found' });
    res.json({ deliveryBoy: boy });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── PUT /api/delivery/me — update own profile ──
router.put('/me', deliveryAuth, upload.single('profileImage'), async (req, res) => {
  try {
    console.log('[PUT /delivery/me] body:', req.body, '| file:', req.file?.filename);
    const { name, phone, workingArea, bikeModel, bikeNumber, bikeCC } = req.body;
    const boy = await DeliveryBoy.findById(req.deliveryBoyId);
    if (!boy) return res.status(404).json({ message: 'Not found' });

    if (name)        boy.name        = name;
    if (phone)       boy.phone       = phone;
    if (workingArea) boy.workingArea = workingArea;
    if (bikeModel)   boy.bikeModel   = bikeModel;
    if (bikeNumber)  boy.bikeNumber  = bikeNumber;
    if (bikeCC !== undefined) boy.bikeCC = bikeCC;
    if (req.file)    boy.profileImage = req.file.filename;

    await boy.save();
    const updated = boy.toObject();
    delete updated.password;
    console.log('[PUT /delivery/me] success, name:', updated.name);
    res.json({ success: true, deliveryBoy: updated });
  } catch (err) {
    console.error('[PUT /delivery/me] error:', err.message);
    res.status(500).json({ message: err.message });
  }
});

// ── PUT /api/delivery/toggle-status ── delivery boy toggles online/offline
router.put('/toggle-status', deliveryAuth, async (req, res) => {
  try {
    const boy = await DeliveryBoy.findById(req.deliveryBoyId);
    if (!boy) return res.status(404).json({ message: 'Not found' });
    boy.isAvailable = !boy.isAvailable;
    await boy.save();
    res.json({ success: true, isAvailable: boy.isAvailable });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── PUT /api/delivery/availability ──
router.put('/availability', deliveryAuth, async (req, res) => {
  try {
    const { isAvailable } = req.body;
    const boy = await DeliveryBoy.findByIdAndUpdate(
      req.deliveryBoyId, { isAvailable }, { new: true }
    );
    res.json({ success: true, isAvailable: boy.isAvailable });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── GET /api/delivery/orders ──
router.get('/orders', deliveryAuth, async (req, res) => {
  try {
    const orders = await Order.find({ deliveryBoyId: req.deliveryBoyId })
      .populate('restaurantId', 'name address phone')
      .select('+handoverOtp') // explicitly include OTP field
      .sort({ createdAt: -1 });
    res.json({ orders });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── PUT /api/delivery/orders/:id/status ──
router.put('/orders/:id/status', deliveryAuth, async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true });

    // If delivered, free up delivery boy
    if (status === 'Delivered') {
      await DeliveryBoy.findByIdAndUpdate(req.deliveryBoyId, {
        isAvailable: true,
        currentOrder: null,
        $inc: { totalDeliveries: 1 }
      });
    }
    res.json({ success: true, order });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── POST /api/delivery/orders/:id/cancel ── delivery boy cancels an order
router.post('/orders/:id/cancel', deliveryAuth, async (req, res) => {
  try {
    const { reason } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    // Only allow cancel if not already delivered/cancelled
    if (['Delivered', 'Cancelled', 'Cancelled - No Response'].includes(order.status)) {
      return res.status(400).json({ message: `Cannot cancel an order with status: ${order.status}` });
    }

    order.status = 'Cancelled';
    await order.save();

    // Free up delivery boy
    await DeliveryBoy.findByIdAndUpdate(req.deliveryBoyId, {
      isAvailable: true,
      currentOrder: null
    });

    // Notify customer only if userId exists on the order
    if (order.userId) {
      const boy = await DeliveryBoy.findById(req.deliveryBoyId).select('name');
      await Notification.create({
        recipientId: order.userId,
        recipientType: 'user',
        title: '❌ Order Cancelled by Delivery Boy',
        message: `Your order #${order._id?.toString().slice(-8)} has been cancelled by the delivery boy${reason ? `. Reason: ${reason}` : '.'}`,
        type: 'cancellation',
        orderId: order._id
      });
    }

    res.json({ success: true, message: 'Order cancelled successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
router.post('/orders/:id/no-response', deliveryAuth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    const boy = await DeliveryBoy.findById(req.deliveryBoyId).select('name phone workingArea');

    // Flag the order — this makes it appear in Delivery Issues tab
    order.customerNotResponding = true;
    order.noResponseReportedAt = new Date();
    await order.save();

    // Also create an AdminReport so it appears in Reports Inbox with full context
    await AdminReport.create({
      fromId: req.deliveryBoyId,
      fromType: 'deliveryBoy',
      fromName: boy?.name || 'Unknown',
      fromPhone: boy?.phone || '',
      fromArea: boy?.workingArea || '',
      title: '🚨 Customer Not Responding',
      message: `Delivery boy ${boy?.name} reported that the customer is not responding at the delivery location.\n\nOrder: #${order._id?.toString().slice(-8)}\nCustomer: ${order.customerName}\nAddress: ${order.address}\nTotal: ₹${order.totalPrice}`,
      type: 'delivery_issue',
      orderId: order._id,
      isRead: false
    });

    res.json({ success: true, message: 'Reported to PJ Admin. Issue visible in Delivery Issues tab.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── POST /api/delivery/report-to-admin ── delivery boy sends message to PJ Admin
router.post('/report-to-admin', deliveryAuth, async (req, res) => {
  try {
    const { title, message, type, orderId } = req.body;
    if (!title || !message) return res.status(400).json({ message: 'Title and message required' });

    const boy = await DeliveryBoy.findById(req.deliveryBoyId).select('name phone workingArea');
    if (!boy) return res.status(404).json({ message: 'Delivery boy not found' });

    // Store as an AdminReport document
    const report = await AdminReport.create({
      fromId: req.deliveryBoyId,
      fromType: 'deliveryBoy',
      fromName: boy.name,
      fromPhone: boy.phone,
      fromArea: boy.workingArea,
      title,
      message,
      type: type || 'general',
      orderId: orderId || null,
      isRead: false
    });

    res.json({ success: true, message: 'Report sent to PJ Admin', report });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
router.get('/notifications', deliveryAuth, async (req, res) => {
  try {
    const notes = await Notification.find({
      recipientId: req.deliveryBoyId,
      recipientType: 'deliveryBoy'
    }).sort({ createdAt: -1 });
    res.json({ notifications: notes });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── Exported helper: auto-assign NEAREST available delivery boy ──
//
// Matching logic (score-based):
//   3 pts — workingArea exactly matches restaurant city or delivery city
//   2 pts — workingArea partially matches restaurant city or delivery city
//   1 pt  — any available delivery boy (fallback)
//
// Tiebreaker: fewest total deliveries → oldest lastAssignedAt (round-robin)
//
export const autoAssignDeliveryBoy = async (order) => {
  try {
    // Extract address tokens from delivery address
    const rawAddress = (order.address || '').toLowerCase();
    const addressTokens = rawAddress
      .split(/[,\n\-]/)
      .map(t => t.trim())
      .filter(t => t.length > 2);

    // Get restaurant's address for better proximity matching
    let restaurantTokens = [];
    if (order.restaurantId) {
      const Restaurant = (await import('../models/Restaurant.js')).default;
      const restaurant = await Restaurant.findById(order.restaurantId).select('address');
      if (restaurant?.address) {
        restaurantTokens = restaurant.address.toLowerCase()
          .split(/[,\n\-]/)
          .map(t => t.trim())
          .filter(t => t.length > 2);
      }
    }

    // All tokens to match against (restaurant area takes priority)
    const allTokens = [...new Set([...restaurantTokens, ...addressTokens])];

    // Get all approved + available + not currently on a delivery
    const availableBoys = await DeliveryBoy.find({
      status: 'approved',
      isAvailable: true,
      currentOrder: null
    }).sort({ totalDeliveries: 1, lastAssignedAt: 1 });

    if (availableBoys.length === 0) {
      console.log(`[AUTO-ASSIGN] No available delivery boys for Order ${order._id}`);
      return null;
    }

    // Score each delivery boy
    const scored = availableBoys.map(boy => {
      const area = (boy.workingArea || '').toLowerCase().trim();
      let score = 0;

      for (const token of allTokens) {
        if (area === token) {
          score = Math.max(score, 3); // exact match
        } else if (area.includes(token) || token.includes(area)) {
          score = Math.max(score, 2); // partial match
        }
      }

      if (score === 0) score = 1; // fallback — assign anyway

      return { boy, score };
    });

    // Sort: highest score → fewest deliveries → oldest lastAssignedAt
    scored.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (a.boy.totalDeliveries !== b.boy.totalDeliveries)
        return a.boy.totalDeliveries - b.boy.totalDeliveries;
      const aTime = a.boy.lastAssignedAt ? new Date(a.boy.lastAssignedAt).getTime() : 0;
      const bTime = b.boy.lastAssignedAt ? new Date(b.boy.lastAssignedAt).getTime() : 0;
      return aTime - bTime;
    });

    const { boy, score } = scored[0];
    const matchType = score === 3 ? 'exact area' : score === 2 ? 'partial area' : 'fallback';

    // Assign order to delivery boy
    await Order.findByIdAndUpdate(order._id, { deliveryBoyId: boy._id });
    await DeliveryBoy.findByIdAndUpdate(boy._id, {
      isAvailable: false,
      currentOrder: order._id,
      lastAssignedAt: new Date()
    });

    // Notify delivery boy
    await Notification.create({
      recipientId: boy._id,
      recipientType: 'deliveryBoy',
      title: '🛵 New Delivery Assigned!',
      message: `New order assigned!\n\nOrder #${order._id?.toString().slice(-8)}\nCustomer: ${order.customerName}\nPhone: ${order.phone || 'N/A'}\nAddress: ${order.address}\nItems: ${order.items?.map(i => `${i.name} ×${i.quantity}`).join(', ')}\nTotal: ₹${order.totalPrice}`,
      type: 'order_update',
      orderId: order._id
    });

    console.log(`[AUTO-ASSIGN] Order ${order._id} → ${boy.name} (${boy.workingArea}) [${matchType}, score=${score}]`);
    return boy;

  } catch (err) {
    console.error('[AUTO-ASSIGN ERROR]', err.message);
    return null;
  }
};

export default router;
