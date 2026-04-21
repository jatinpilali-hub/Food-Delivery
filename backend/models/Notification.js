import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  recipientId: { type: mongoose.Schema.Types.ObjectId, required: true },
  recipientType: { type: String, enum: ['user', 'restaurant', 'deliveryBoy'], required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: {
    type: String,
    enum: ['order_update', 'delivery_issue', 'no_response', 'cancellation',
           'approval', 'rejection', 'payment', 'general'],
    default: 'general'
  },
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', default: null },
  isRead: { type: Boolean, default: false },
  // For no-response auto-cancel: deadline 1h after notification sent
  autoCancel: { type: Boolean, default: false },
  autoCancelAt: { type: Date, default: null },
  cancelled: { type: Boolean, default: false }
}, { timestamps: true });

export default mongoose.model('Notification', notificationSchema);
