import express from 'express';
import Stripe from 'stripe';
import Restaurant from '../models/Restaurant.js';

const router = express.Router();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// POST /api/restaurant-payment/create-session/:restaurantId
router.post('/create-session/:restaurantId', async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.restaurantId);
    if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });
    if (restaurant.paymentStatus === 'paid') {
      return res.status(400).json({ message: 'Registration fee already paid' });
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [{
        price_data: {
          currency: 'inr',
          product_data: { name: `JatPra Registration Fee — ${restaurant.name}` },
          unit_amount: 10000 // ₹100 in paise
        },
        quantity: 1
      }],
      mode: 'payment',
      success_url: `${process.env.R_FRONTEND_URL}/payment-success?session_id={CHECKOUT_SESSION_ID}&restaurant_id=${restaurant._id}`,
      cancel_url: `${process.env.R_FRONTEND_URL}/payment-cancel`,
      metadata: { restaurantId: restaurant._id.toString() }
    });

    restaurant.paymentSessionId = session.id;
    await restaurant.save();

    res.json({ url: session.url });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/restaurant-payment/verify
router.get('/verify', async (req, res) => {
  try {
    const { session_id, restaurant_id } = req.query;
    const session = await stripe.checkout.sessions.retrieve(session_id);

    if (session.payment_status === 'paid') {
      await Restaurant.findByIdAndUpdate(restaurant_id, { paymentStatus: 'paid' });
      res.json({ success: true });
    } else {
      res.json({ success: false });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
