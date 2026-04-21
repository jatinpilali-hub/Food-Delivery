import express from 'express';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import adminAuth from '../middleware/authMiddleware.js';
import jwt from 'jsonwebtoken';

const router = express.Router();

// ── Restaurant auth helper ──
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

// GET /api/orders/restaurant-orders
router.get('/restaurant-orders', restaurantAuth, async (req, res) => {
  try {
    const restaurantId = req.restaurantId;
    console.log('[restaurant-orders] restaurantId:', restaurantId?.toString());

    const restaurantProducts = await Product.find({ restaurantId }).select('_id name');
    console.log('[restaurant-orders] products:', restaurantProducts.length);
    const productIds = restaurantProducts.map(p => p._id);
    const productNames = restaurantProducts.map(p => p.name.toLowerCase());

    let orders = [];

    // Always include orders directly linked to this restaurant
    const directOrders = await Order.find({ restaurantId })
      .populate('deliveryBoyId', 'name phone')
      .sort({ createdAt: -1 });

    if (productIds.length > 0) {
      // Also find orders containing this restaurant's products (by productId or name)
      const productOrders = await Order.find({
        restaurantId: { $ne: restaurantId }, // avoid duplicates
        $or: [
          { 'items.productId': { $in: productIds } },
          { 'items.name': { $in: restaurantProducts.map(p => p.name) } }
        ]
      })
        .populate('deliveryBoyId', 'name phone')
        .sort({ createdAt: -1 });

      orders = [...directOrders, ...productOrders];
    } else {
      orders = directOrders;
    }

    console.log('[restaurant-orders] total orders returned:', orders.length);

    res.json({ orders });
  } catch (err) {
    console.error('[restaurant-orders error]', err.message);
    res.status(500).json({ message: err.message });
  }
});

// GET /api/orders/restaurant-stats
router.get('/restaurant-stats', restaurantAuth, async (req, res) => {
  try {
    const rid = req.restaurantId.toString();

    // Get all products for this restaurant (with their ratings)
    const myProducts = await Product.find({ restaurantId: rid }).select('_id name avgRating ratings');
    const productIds = myProducts.map(p => p._id);
    const productNames = myProducts.map(p => p.name);

    // Orders: directly linked OR containing this restaurant's products
    const orderQuery = productIds.length > 0
      ? { $or: [
          { restaurantId: rid },
          { 'items.productId': { $in: productIds } },
          { 'items.name': { $in: productNames } }
        ]}
      : { restaurantId: rid };

    const allOrders = await Order.find(orderQuery).select('status totalPrice paymentStatus isPaid');

    const totalOrders = allOrders.length;
    const pendingOrders = allOrders.filter(o =>
      ['Pending', 'Preparing', 'Food Ready', 'Processing'].includes(o.status)
    ).length;
    const revenue = allOrders
      .filter(o => o.paymentStatus === 'paid' || o.isPaid === true)
      .reduce((sum, o) => sum + (o.totalPrice || 0), 0);

    // Avg rating = average of all product avgRatings (only rated products)
    const ratedProducts = myProducts.filter(p => p.ratings?.length > 0);
    const avgRating = ratedProducts.length > 0
      ? parseFloat((ratedProducts.reduce((sum, p) => sum + (p.avgRating || 0), 0) / ratedProducts.length).toFixed(1))
      : 0;

    // Total individual reviews across all products
    const totalRatings = myProducts.reduce((sum, p) => sum + (p.ratings?.length || 0), 0);

    console.log(`[restaurant-stats] rid=${rid} orders=${totalOrders} revenue=${revenue} products=${myProducts.length} ratedProducts=${ratedProducts.length} avgRating=${avgRating}`);

    res.json({
      totalOrders,
      pendingOrders,
      revenue: parseFloat(revenue.toFixed(2)),
      avgRating,
      totalRatings
    });
  } catch (err) {
    console.error('[restaurant-stats error]', err.message);
    res.status(500).json({ message: err.message });
  }
});

// GET /api/orders/migrate-restaurant-ids
router.get('/migrate-restaurant-ids', async (req, res) => {
  try {
    const { restaurantId } = req.query;
    if (!restaurantId) return res.status(400).json({ message: 'restaurantId query param required' });

    // 1. Update all products that have no restaurantId
    const productResult = await Product.updateMany(
      { restaurantId: null },
      { $set: { restaurantId } }
    );

    // 2. Get all product IDs now belonging to this restaurant
    const products = await Product.find({ restaurantId }).select('_id name');
    const productIds = products.map(p => p._id);
    const productNames = products.map(p => p.name);

    // 3. Force-update ALL orders that have no restaurantId
    // (since this is a single-restaurant setup, all orders belong to this restaurant)
    const orderResult = await Order.updateMany(
      { restaurantId: null },
      { $set: { restaurantId } }
    );

    const totalOrders = await Order.countDocuments({ restaurantId });

    res.json({
      success: true,
      productsUpdated: productResult.modifiedCount,
      ordersUpdated: orderResult.modifiedCount,
      totalOrdersForRestaurant: totalOrders,
      message: `Migration complete. ${productResult.modifiedCount} products and ${orderResult.modifiedCount} orders updated.`
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
router.get('/user', async (req, res) => {
  try {
    const { email } = req.query;
    if (!email) return res.status(400).json({ success: false, message: 'Email required' });
    const orders = await Order.find({ customerEmail: email }).sort({ createdAt: -1 });
    res.json({ success: true, orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/orders/:id/generate-otp — restaurant generates OTP on handover
router.post('/:id/generate-otp', restaurantAuth, async (req, res) => {
  try {
    const otp = Math.floor(1000 + Math.random() * 9000).toString(); // 4-digit OTP
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { handoverOtp: otp, handoverOtpVerified: false, status: 'Shipped' },
      { new: true }
    );
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json({ success: true, otp, orderId: order._id });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/orders/:id/verify-otp — delivery boy verifies OTP to confirm pickup
router.post('/:id/verify-otp', async (req, res) => {
  try {
    const { otp } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    console.log(`[OTP-VERIFY] orderId=${req.params.id} | DB="${order.handoverOtp}" | sent="${otp}"`);

    // If OTP was already cleared (verified before or expired), just allow pickup
    if (!order.handoverOtp) {
      order.handoverOtpVerified = true;
      order.status = 'Out for Delivery';
      await order.save();
      return res.json({ success: true, message: 'Order picked up!' });
    }

    // Trim and compare as strings
    if (String(order.handoverOtp).trim() !== String(otp).trim()) {
      return res.status(400).json({
        success: false,
        message: `Invalid OTP. Expected ${order.handoverOtp}, got ${otp}`
      });
    }

    order.handoverOtpVerified = true;
    order.status = 'Out for Delivery';
    order.handoverOtp = null;
    await order.save();
    res.json({ success: true, message: 'OTP verified. Order picked up!' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
router.put('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'Authentication required' });
    const order = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json({ success: true, order });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/orders — admin only
router.get('/', adminAuth, async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json({ success: true, orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/orders/:id — admin only
router.get('/:id', adminAuth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// PUT /api/orders/:id — admin status update
router.put('/:id', adminAuth, async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['Pending', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled', 'Cancelled - No Response'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }
    const order = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, order, message: 'Order status updated' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/orders
router.post('/', async (req, res) => {
  try {
    const { customerName, customerEmail, address, items, totalPrice, paymentMethod } = req.body;
    const order = new Order({ customerName, customerEmail, address, items, totalPrice, paymentMethod });
    await order.save();

    // Auto-assign nearest delivery boy for COD orders immediately
    if (paymentMethod === 'COD' || paymentMethod === 'cod') {
      const { autoAssignDeliveryBoy } = await import('./deliveryRoutes.js');
      await autoAssignDeliveryBoy(order);
    }

    res.status(201).json({ success: true, order, message: 'Order placed successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
