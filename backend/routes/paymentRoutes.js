import express from 'express';
import Stripe from 'stripe';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import { autoAssignDeliveryBoy } from './deliveryRoutes.js';

const router = express.Router();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// POST /api/payment/create-checkout-session
// Creates a Stripe Checkout session and saves a pending order
router.post('/create-checkout-session', async (req, res) => {
  const { orderData } = req.body;

  if (!orderData || !orderData.items?.length) {
    return res.status(400).json({ success: false, message: 'Invalid order data' });
  }

  try {
    // Auto-detect restaurantId from the first product in the order
    let restaurantId = orderData.restaurantId || null;
    if (!restaurantId && orderData.items?.length > 0) {
      const firstProduct = await Product.findById(orderData.items[0].productId).select('restaurantId');
      if (firstProduct?.restaurantId) restaurantId = firstProduct.restaurantId;
    }

    // Save order as Pending first
    const order = new Order({
      userId: orderData.userId || null,
      restaurantId: restaurantId,
      customerName: orderData.customerName,
      customerEmail: orderData.customerEmail,
      address: orderData.address,
      phone: orderData.phone || '',
      items: orderData.items,
      totalPrice: orderData.totalPrice,
      paymentMethod: 'Stripe',
      isPaid: false,
      status: 'Pending',
    });
    await order.save();

    // Build Stripe line items
    const lineItems = orderData.items.map((item) => ({
      price_data: {
        currency: 'inr',
        product_data: {
          name: item.name,
        },
        unit_amount: Math.round(item.price * 100), // paise
      },
      quantity: item.quantity,
    }));

    // Add delivery fee as a line item
    lineItems.push({
      price_data: {
        currency: 'inr',
        product_data: { name: 'Delivery Fee' },
        unit_amount: 200, // ₹2 in paise
      },
      quantity: 1,
    });

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: lineItems,
      mode: 'payment',
      success_url: `${process.env.FRONTEND_URL}/payment-success?orderId=${order._id}`,
      cancel_url: `${process.env.FRONTEND_URL}/payment-cancel?orderId=${order._id}`,
      customer_email: orderData.customerEmail,
      metadata: { orderId: order._id.toString() },
    });

    res.json({ success: true, sessionUrl: session.url, orderId: order._id });
  } catch (error) {
    console.error('Stripe error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/payment/verify?orderId=...
// Called after redirect from Stripe to confirm payment
router.get('/verify', async (req, res) => {
  const { orderId } = req.query;
  try {
    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    // Mark as paid
    order.isPaid = true;
    order.status = 'Processing';
    await order.save();

    // Auto-assign nearest available delivery boy
    await autoAssignDeliveryBoy(order);

    res.json({ success: true, order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/payment/cancel?orderId=...
// Called when user cancels — delete the pending order
router.get('/cancel', async (req, res) => {
  const { orderId } = req.query;
  try {
    await Order.findByIdAndDelete(orderId);
    res.json({ success: true, message: 'Order cancelled' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
