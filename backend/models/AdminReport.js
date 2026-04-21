import mongoose from 'mongoose';

const adminReportSchema = new mongoose.Schema({
  fromId:    { type: mongoose.Schema.Types.ObjectId, required: true },
  fromType:  { type: String, enum: ['deliveryBoy', 'restaurant'], required: true },
  fromName:  { type: String, required: true },
  fromPhone: { type: String, default: '' },
  fromArea:  { type: String, default: '' },
  title:     { type: String, required: true },
  message:   { type: String, required: true },
  type: {
    type: String,
    enum: ['general', 'delivery_issue', 'order_update', 'complaint', 'emergency'],
    default: 'general'
  },
  orderId:   { type: mongoose.Schema.Types.ObjectId, ref: 'Order', default: null },
  isRead:    { type: Boolean, default: false },
  adminReply: { type: String, default: '' }
}, { timestamps: true });

export default mongoose.model('AdminReport', adminReportSchema);
