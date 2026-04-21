/**
 * Seed script - creates sample orders for testing
 * Run: node seed.js
 */
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Order from './models/Order.js';

dotenv.config();

const sampleOrders = [
  {
    customerName: 'John Smith',
    customerEmail: 'john@example.com',
    address: '123 Main St, New York, NY 10001',
    items: [
      { name: 'Margherita Pizza', price: 12.99, quantity: 2 },
      { name: 'Caesar Salad', price: 8.50, quantity: 1 },
    ],
    totalPrice: 34.48,
    status: 'Pending',
    paymentMethod: 'COD',
  },
  {
    customerName: 'Jane Doe',
    customerEmail: 'jane@example.com',
    address: '456 Oak Ave, Los Angeles, CA 90001',
    items: [
      { name: 'Chicken Burger', price: 10.99, quantity: 3 },
    ],
    totalPrice: 32.97,
    status: 'Shipped',
    paymentMethod: 'Online',
  },
  {
    customerName: 'Bob Johnson',
    customerEmail: 'bob@example.com',
    address: '789 Pine Rd, Chicago, IL 60601',
    items: [
      { name: 'Pasta Carbonara', price: 14.99, quantity: 1 },
      { name: 'Garlic Bread', price: 4.99, quantity: 2 },
    ],
    totalPrice: 24.97,
    status: 'Delivered',
    paymentMethod: 'Online',
  },
];

const seed = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  await Order.deleteMany({});
  await Order.insertMany(sampleOrders);
  console.log('Sample orders seeded successfully');
  process.exit(0);
};

seed().catch((err) => { console.error(err); process.exit(1); });
