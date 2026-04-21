import express from 'express';
import jwt from 'jsonwebtoken';
import Notification from '../models/Notification.js';
import Order from '../models/Order.js';

const router = express.Router();

const userAuth = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'No token' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    // Support both { id } and { userId } token formats
    req.userId = decoded.id || decoded.userId;
    if (!req.userId) return res.status(401).json({ message: 'Invalid token payload' });
    next();
  } catch { res.status(401).json({ message: 'Invalid token' }); }
};

// GET /api/notifications/mine — user's notifications
router.get('/mine', userAuth, async (req, res) => {
  try {
    const notes = await Notification.find({ recipientId: req.userId, recipientType: 'user' })
      .sort({ createdAt: -1 }).limit(20);
    res.json({ notifications: notes });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/notifications/:id/read
router.put('/:id/read', userAuth, async (req, res) => {
  try {
    await Notification.findByIdAndUpdate(req.params.id, { isRead: true });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/notifications/respond — customer responds to no-response notification
router.post('/respond', userAuth, async (req, res) => {
  try {
    const { orderId } = req.body;
    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    // Customer responded — clear no-response flag
    order.customerNotResponding = false;
    order.autoCancelAt = null;
    order.status = 'Out for Delivery';
    await order.save();

    await Notification.updateMany(
      { orderId, type: 'no_response' },
      { cancelled: true, isRead: true }
    );

    res.json({ success: true, message: 'Response recorded. Delivery will continue.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
