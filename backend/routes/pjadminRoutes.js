import express from 'express';
import jwt from 'jsonwebtoken';
import Restaurant from '../models/Restaurant.js';
import Order from '../models/Order.js';
import DeliveryBoy from '../models/DeliveryBoy.js';
import Notification from '../models/Notification.js';
import User from '../models/User.js';
import AdminReport from '../models/AdminReport.js';
import Product from '../models/Product.js';
import SiteSettings from '../models/SiteSettings.js';
import upload from '../middleware/upload.js';
const router = express.Router();

// PJ Admin auth middleware
const pjAdminAuth = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'No token' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role !== 'pjadmin') return res.status(403).json({ message: 'Forbidden' });
    next();
  } catch { res.status(401).json({ message: 'Invalid token' }); }
};

// POST /api/pjadmin/login
router.post('/login', (req, res) => {
  const { email, password } = req.body;
  if (email !== process.env.PJADMIN_EMAIL || password !== process.env.PJADMIN_PASSWORD) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }
  const token = jwt.sign({ role: 'pjadmin', email }, process.env.JWT_SECRET, { expiresIn: '1d' });
  res.json({ success: true, token });
});

// GET /api/pjadmin/restaurants — all restaurant requests
router.get('/restaurants', pjAdminAuth, async (req, res) => {
  try {
    const { status } = req.query;
    const filter = status ? { status } : {};
    const restaurants = await Restaurant.find(filter).select('-password').sort({ createdAt: -1 });
    res.json({ restaurants });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/pjadmin/restaurants/:id/approve
router.put('/restaurants/:id/approve', pjAdminAuth, async (req, res) => {
  try {
    const r = await Restaurant.findByIdAndUpdate(
      req.params.id,
      { status: 'approved', isActive: true, rejectionReason: '' },
      { new: true }
    );
    // Notify restaurant
    await Notification.create({
      recipientId: r._id,
      recipientType: 'restaurant',
      title: 'Registration Approved!',
      message: `Congratulations! Your restaurant "${r.name}" has been approved. You can now log in and start managing your menu.`,
      type: 'approval'
    });
    res.json({ success: true, restaurant: r });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/pjadmin/restaurants/:id/reject
router.put('/restaurants/:id/reject', pjAdminAuth, async (req, res) => {
  try {
    const { reason } = req.body;
    const r = await Restaurant.findByIdAndUpdate(
      req.params.id,
      { status: 'rejected', isActive: false, rejectionReason: reason || 'Application rejected.' },
      { new: true }
    );
    await Notification.create({
      recipientId: r._id,
      recipientType: 'restaurant',
      title: 'Registration Rejected',
      message: `Your restaurant "${r.name}" registration was rejected. Reason: ${reason || 'Does not meet requirements.'}`,
      type: 'rejection'
    });
    res.json({ success: true, restaurant: r });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/pjadmin/delivery-issues — orders with customer not responding
router.get('/delivery-issues', pjAdminAuth, async (req, res) => {
  try {
    const orders = await Order.find({ customerNotResponding: true, status: { $ne: 'Cancelled - No Response' } })
      .populate('deliveryBoyId', 'name phone')
      .populate('restaurantId', 'name')
      .sort({ noResponseReportedAt: -1 });
    res.json({ orders });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/pjadmin/orders/:id/notify-customer — send notification to customer
router.post('/orders/:id/notify-customer', pjAdminAuth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    const now = new Date();
    const autoCancelAt = new Date(now.getTime() + 60 * 60 * 1000); // +1 hour

    order.noResponseNotificationSentAt = now;
    order.autoCancelAt = autoCancelAt;
    await order.save();

    // Send notification to customer
    await Notification.create({
      recipientId: order.userId,
      recipientType: 'user',
      title: '🚨 Delivery Attempt - Please Respond',
      message: `Your delivery boy is at your location for Order #${order._id}. Please respond within 1 hour or your order will be automatically cancelled.`,
      type: 'no_response',
      orderId: order._id,
      autoCancel: true,
      autoCancelAt
    });

    res.json({ success: true, message: 'Notification sent. Auto-cancel scheduled at ' + autoCancelAt });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/pjadmin/orders/:id/cancel-no-response — manually cancel
router.post('/orders/:id/cancel-no-response', pjAdminAuth, async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status: 'Cancelled - No Response', customerNotResponding: false },
      { new: true }
    );
    await Notification.create({
      recipientId: order.userId,
      recipientType: 'user',
      title: 'Order Cancelled',
      message: `Your order #${order._id} has been cancelled due to no response within 1 hour.`,
      type: 'cancellation',
      orderId: order._id
    });
    res.json({ success: true, order });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/pjadmin/send-notification
router.post('/send-notification', pjAdminAuth, async (req, res) => {
  try {
    const { recipientType, recipientId, title, message, type } = req.body;
    if (!recipientType || !recipientId || !title || !message) {
      return res.status(400).json({ message: 'recipientType, recipientId, title and message are required' });
    }
    const note = await Notification.create({
      recipientId, recipientType,
      title, message,
      type: type || 'general'
    });
    res.json({ success: true, notification: note });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/pjadmin/recipients — list restaurants + delivery boys + users for the send form
router.get('/recipients', pjAdminAuth, async (req, res) => {
  try {
    const [restaurants, deliveryBoys, users] = await Promise.all([
      Restaurant.find({ status: 'approved' }).select('name email').sort({ name: 1 }),
      DeliveryBoy.find({ status: 'approved' }).select('name email').sort({ name: 1 }),
      User.find().select('name email').sort({ name: 1 })
    ]);
    res.json({ restaurants, deliveryBoys, users });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
// GET /api/pjadmin/reports — all incoming reports from delivery boys & restaurants
router.get('/reports', pjAdminAuth, async (req, res) => {
  try {
    const { isRead, source } = req.query;

    // AdminReports (from delivery boys and restaurants)
    const reportFilter = isRead !== undefined ? { isRead: isRead === 'true' } : {};
    const adminReports = await AdminReport.find(reportFilter).sort({ createdAt: -1 });

    // User notifications (from customers — no_response responses, order issues)
    let userNotes = [];
    if (!source || source === 'users') {
      const noteFilter = { recipientType: 'user' };
      if (isRead !== undefined) noteFilter.isRead = isRead === 'true';
      const rawNotes = await Notification.find(noteFilter)
        .populate('orderId', 'customerName customerEmail address totalPrice')
        .sort({ createdAt: -1 })
        .limit(50);

      userNotes = rawNotes.map(n => ({
        _id: n._id,
        fromType: 'user',
        fromName: n.orderId?.customerName || 'Customer',
        fromPhone: '',
        fromArea: '',
        title: n.title,
        message: n.message,
        type: n.type,
        orderId: n.orderId,
        isRead: n.isRead,
        adminReply: '',
        createdAt: n.createdAt,
        _source: 'notification'
      }));
    }

    // Merge and sort by date
    const all = [...adminReports.map(r => ({ ...r.toObject(), _source: 'report' })), ...userNotes]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.json({ reports: all });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/pjadmin/reports/:id/read
router.put('/reports/:id/read', pjAdminAuth, async (req, res) => {
  try {
    const report = await AdminReport.findByIdAndUpdate(req.params.id, { isRead: true }, { new: true });
    res.json({ success: true, report });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/pjadmin/reports/:id/reply
router.put('/reports/:id/reply', pjAdminAuth, async (req, res) => {
  try {
    const { reply } = req.body;
    const report = await AdminReport.findByIdAndUpdate(
      req.params.id, { adminReply: reply, isRead: true }, { new: true }
    );
    await Notification.create({
      recipientId: report.fromId,
      recipientType: report.fromType,
      title: '📩 PJ Admin replied to your report',
      message: `Re: "${report.title}"\n\n${reply}`,
      type: 'general'
    });
    res.json({ success: true, report });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/pjadmin/users — all registered customers
router.get('/users', pjAdminAuth, async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json({ users });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/stats', pjAdminAuth, async (req, res) => {
  try {
    const [totalRestaurants, pendingRestaurants, totalOrders, deliveryIssues, totalUsers, pendingDeliveryBoys, unreadReports] = await Promise.all([
      Restaurant.countDocuments({ status: 'approved' }),
      Restaurant.countDocuments({ status: 'pending' }),
      Order.countDocuments(),
      Order.countDocuments({ customerNotResponding: true }),
      User.countDocuments(),
      DeliveryBoy.countDocuments({ status: 'pending' }),
      AdminReport.countDocuments({ isRead: false })
    ]);
    res.json({ totalRestaurants, pendingRestaurants, totalOrders, deliveryIssues, totalUsers, pendingDeliveryBoys, unreadReports });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/pjadmin/delivery-boys
router.get('/delivery-boys', pjAdminAuth, async (req, res) => {
  try {
    const { status } = req.query;
    const filter = status ? { status } : {};
    const boys = await DeliveryBoy.find(filter).select('-password').sort({ createdAt: -1 });
    res.json({ deliveryBoys: boys });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/pjadmin/delivery-boys/:id/history  ← MUST be before /:id routes
router.get('/delivery-boys/:id/history', pjAdminAuth, async (req, res) => {
  try {
    const orders = await Order.find({ deliveryBoyId: req.params.id })
      .populate('restaurantId', 'name')
      .sort({ createdAt: -1 });
    res.json({ orders });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/pjadmin/delivery-boys/:id/approve
router.put('/delivery-boys/:id/approve', pjAdminAuth, async (req, res) => {
  try {
    const boy = await DeliveryBoy.findByIdAndUpdate(
      req.params.id,
      { status: 'approved', isAvailable: true, rejectionReason: '' },
      { new: true }
    );
    await Notification.create({
      recipientId: boy._id,
      recipientType: 'deliveryBoy',
      title: '✅ Application Approved!',
      message: `Congratulations ${boy.name}! Your delivery boy application has been approved. You can now log in and start accepting deliveries.`,
      type: 'approval'
    });
    res.json({ success: true, deliveryBoy: boy });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/pjadmin/delivery-boys/:id/reject
router.put('/delivery-boys/:id/reject', pjAdminAuth, async (req, res) => {
  try {
    const { reason } = req.body;
    const boy = await DeliveryBoy.findByIdAndUpdate(
      req.params.id,
      { status: 'rejected', isAvailable: false, rejectionReason: reason || 'Application rejected.' },
      { new: true }
    );
    res.json({ success: true, deliveryBoy: boy });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/pjadmin/delivery-boys/:id
router.delete('/delivery-boys/:id', pjAdminAuth, async (req, res) => {
  try {
    await DeliveryBoy.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Delivery boy removed' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/pjadmin/delivery-boys — create delivery boy account (legacy)
router.post('/delivery-boys', pjAdminAuth, async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;
    const boy = await DeliveryBoy.create({
      name, age: 25, email, phone, password,
      licenseNumber: 'ADMIN-CREATED', bikeModel: 'N/A',
      bikeNumber: 'N/A', workingArea: 'All',
      status: 'approved', isAvailable: true
    });
    res.status(201).json({ success: true, deliveryBoy: { id: boy._id, name: boy.name } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
router.get('/orders', pjAdminAuth, async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('restaurantId', 'name')
      .populate('deliveryBoyId', 'name phone')
      .sort({ createdAt: -1 });
    res.json({ orders });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/pjadmin/orders/:id/assign-delivery
router.put('/orders/:id/assign-delivery', pjAdminAuth, async (req, res) => {
  try {
    const { deliveryBoyId } = req.body;
    const order = await Order.findByIdAndUpdate(req.params.id, { deliveryBoyId }, { new: true });
    await DeliveryBoy.findByIdAndUpdate(deliveryBoyId, { currentOrder: order._id, isAvailable: false });
    res.json({ success: true, order });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/pjadmin/fix-product/:id — fix product restaurantId
router.put('/fix-product/:id', pjAdminAuth, async (req, res) => {
  try {
    const { restaurantId } = req.body;
    const p = await Product.findByIdAndUpdate(req.params.id, { restaurantId }, { new: true });
    res.json({ success: true, product: { name: p.name, restaurantId: p.restaurantId } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── SITE SETTINGS ──

// GET /api/pjadmin/site-settings — public (no auth needed for customer portal)
router.get('/site-settings', async (req, res) => {
  try {
    let settings = await SiteSettings.findOne();
    if (!settings) settings = await SiteSettings.create({});
    res.json({ success: true, settings });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/pjadmin/site-settings/hero — update hero section
router.put('/site-settings/hero', pjAdminAuth, upload.single('heroImage'), async (req, res) => {
  try {
    const { heroTitle, heroSubtitle, heroButtonText } = req.body;
    let settings = await SiteSettings.findOne();
    if (!settings) settings = new SiteSettings();

    if (heroTitle)      settings.heroTitle      = heroTitle;
    if (heroSubtitle)   settings.heroSubtitle   = heroSubtitle;
    if (heroButtonText) settings.heroButtonText = heroButtonText;
    if (req.file)       settings.heroImage      = req.file.filename;

    await settings.save();
    res.json({ success: true, settings });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/pjadmin/site-settings/categories — add extra category
router.post('/site-settings/categories', pjAdminAuth, upload.single('image'), async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ message: 'Category name required' });

    let settings = await SiteSettings.findOne();
    if (!settings) settings = new SiteSettings();

    settings.extraCategories.push({
      name,
      image: req.file ? req.file.filename : ''
    });
    await settings.save();
    res.json({ success: true, settings });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/pjadmin/site-settings/categories/:id — remove extra category
router.delete('/site-settings/categories/:id', pjAdminAuth, async (req, res) => {
  try {
    let settings = await SiteSettings.findOne();
    if (!settings) return res.status(404).json({ message: 'Settings not found' });

    settings.extraCategories = settings.extraCategories.filter(
      c => c._id.toString() !== req.params.id
    );
    await settings.save();
    res.json({ success: true, settings });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
