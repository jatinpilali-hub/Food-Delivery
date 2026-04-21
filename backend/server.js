import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import connectDB from './config/db.js';
import productRoutes from './routes/productRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import restaurantRoutes from './routes/restaurantRoutes.js';
import restaurantPaymentRoutes from './routes/restaurantPaymentRoutes.js';
import deliveryRoutes from './routes/deliveryRoutes.js';
import pjadminRoutes from './routes/pjadminRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import Order from './models/Order.js';
import Notification from './models/Notification.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

connectDB();

app.use(cors());
app.use(express.json());
app.use('/images', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/restaurants', restaurantRoutes);
app.use('/api/restaurant-payment', restaurantPaymentRoutes);
app.use('/api/delivery', deliveryRoutes);
app.use('/api/pjadmin', pjadminRoutes);
app.use('/api/notifications', notificationRoutes);

app.get('/', (req, res) => res.send('JatPra API running...'));

// ── Auto-cancel job: runs every 5 minutes ──
// Cancels orders where autoCancelAt has passed and customer hasn't responded
setInterval(async () => {
  try {
    const now = new Date();
    const expiredOrders = await Order.find({
      customerNotResponding: true,
      autoCancelAt: { $lte: now },
      status: { $nin: ['Cancelled - No Response', 'Delivered', 'Cancelled'] }
    });

    for (const order of expiredOrders) {
      order.status = 'Cancelled - No Response';
      order.customerNotResponding = false;
      await order.save();

      // Notify customer
      await Notification.create({
        recipientId: order.userId,
        recipientType: 'user',
        title: 'Order Auto-Cancelled',
        message: `Your order #${order._id} was automatically cancelled because no response was received within 1 hour.`,
        type: 'cancellation',
        orderId: order._id
      });

      console.log(`[AUTO-CANCEL] Order ${order._id} cancelled — no response`);
    }
  } catch (err) {
    console.error('[AUTO-CANCEL ERROR]', err.message);
  }
}, 5 * 60 * 1000); // every 5 min

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
