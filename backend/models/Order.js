import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  name: String,
  price: Number,
  quantity: Number,
  image: String,
});

const orderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant' },
  customerName: { type: String, required: true },
  customerEmail: { type: String, required: true },
  address: { type: String, required: true },
  phone: { type: String, default: '' },
  items: [orderItemSchema],
  totalPrice: { type: Number, required: true },
  status: {
    type: String,
    enum: ['Pending', 'Preparing', 'Food Ready', 'Processing', 'Shipped',
           'Out for Delivery', 'Delivered', 'Cancelled', 'Cancelled - No Response'],
    default: 'Pending',
  },
  paymentMethod: { type: String, default: 'COD' },
  isPaid: { type: Boolean, default: false },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed'],
    default: 'pending'
  },
  stripeSessionId: { type: String, default: '' },
  // Delivery boy
  deliveryBoyId: { type: mongoose.Schema.Types.ObjectId, ref: 'DeliveryBoy', default: null },
  // OTP for handover verification
  handoverOtp: { type: String, default: null },
  handoverOtpVerified: { type: Boolean, default: false },
  // No-response tracking
  customerNotResponding: { type: Boolean, default: false },
  noResponseReportedAt: { type: Date, default: null },
  noResponseNotificationSentAt: { type: Date, default: null },
  autoCancelAt: { type: Date, default: null },
  deliveryAddress: {
    firstName: String, lastName: String, email: String,
    street: String, city: String, state: String,
    zipCode: String, country: String, phone: String
  }
}, { timestamps: true });

export default mongoose.model('Order', orderSchema);
