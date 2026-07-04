import dotenv from 'dotenv';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import User from '../models/User.js';

dotenv.config();

const requiredVars = ['MONGO_URI', 'ADMIN_NAME', 'ADMIN_EMAIL', 'ADMIN_PHONE', 'ADMIN_PASSWORD'];
const missingVars = requiredVars.filter((key) => !process.env[key]);

if (missingVars.length > 0) {
  console.error(`Missing required environment variables: ${missingVars.join(', ')}`);
  console.error('Set them in backend/.env, then run: npm run seed:admin');
  process.exit(1);
}

await connectDB();

const adminEmail = process.env.ADMIN_EMAIL.toLowerCase().trim();
const existingAdmin = await User.findOne({ email: adminEmail }).select('+password');

if (existingAdmin) {
  existingAdmin.name = process.env.ADMIN_NAME;
  existingAdmin.phone = process.env.ADMIN_PHONE;
  existingAdmin.password = process.env.ADMIN_PASSWORD;
  existingAdmin.role = 'admin';
  existingAdmin.isActive = true;
  await existingAdmin.save();

  console.log(`Admin synced from .env: ${existingAdmin.email}`);
  await mongoose.disconnect();
  process.exit(0);
}

const admin = await User.create({
  name: process.env.ADMIN_NAME,
  email: adminEmail,
  phone: process.env.ADMIN_PHONE,
  password: process.env.ADMIN_PASSWORD,
  role: 'admin',
});

console.log(`Admin created: ${admin.email}`);
await mongoose.disconnect();
