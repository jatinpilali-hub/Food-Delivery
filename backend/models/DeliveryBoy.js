import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const deliveryBoySchema = new mongoose.Schema({
  // Personal details
  name:          { type: String, required: true, trim: true },
  age:           { type: Number, required: true, min: 18, max: 60 },
  phone:         { type: String, required: true },
  email:         { type: String, required: true, unique: true, lowercase: true },
  password:      { type: String, required: true },
  // License & vehicle
  licenseNumber: { type: String, required: true },
  bikeModel:     { type: String, required: true },
  bikeNumber:    { type: String, required: true },
  bikeCC:        { type: String, default: '' },
  // Work area
  workingArea:   { type: String, required: true },  // city / locality
  // Approval
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  rejectionReason: { type: String, default: '' },
  // Operational
  isAvailable:   { type: Boolean, default: false },  // false until approved
  currentOrder:  { type: mongoose.Schema.Types.ObjectId, ref: 'Order', default: null },
  totalDeliveries: { type: Number, default: 0 },
  lastAssignedAt: { type: Date, default: null },  // for round-robin fairness
  profileImage:  { type: String, default: '' }    // profile photo filename
}, { timestamps: true });

deliveryBoySchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

export default mongoose.model('DeliveryBoy', deliveryBoySchema);
