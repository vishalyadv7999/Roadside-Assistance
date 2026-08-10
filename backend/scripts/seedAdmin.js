import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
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
const adminPassword = process.env.ADMIN_PASSWORD.trim();
const hashedPassword = await bcrypt.hash(adminPassword, 10);

const syncResult = await User.updateOne(
  { email: adminEmail },
  {
    $set: {
      name: process.env.ADMIN_NAME.trim(),
      phone: process.env.ADMIN_PHONE.trim(),
      password: hashedPassword,
      role: 'admin',
      isActive: true,
    },
    $setOnInsert: {
      email: adminEmail,
      createdAt: new Date(),
    },
  },
  { upsert: true },
);

const action = syncResult.upsertedCount > 0 ? 'created' : 'synced';
console.log(`Admin ${action} from .env: ${adminEmail}`);

const admin = await User.findOne({ email: adminEmail }).select('+password');
const passwordMatches = admin ? await admin.matchPassword(adminPassword) : false;

if (!admin || admin.role !== 'admin' || !admin.isActive || !passwordMatches) {
  console.error('Admin seed verification failed');
  await mongoose.disconnect();
  process.exit(1);
}

console.log(`Admin verified: ${admin.email}`);
await mongoose.disconnect();
