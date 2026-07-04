import mongoose from 'mongoose';

const pricingSchema = new mongoose.Schema(
  {
    breakdown_repair: { type: Number, min: [0, 'Pricing cannot be negative'], default: 0 },
    towing: { type: Number, min: [0, 'Pricing cannot be negative'], default: 0 },
    battery_jump_start: { type: Number, min: [0, 'Pricing cannot be negative'], default: 0 },
    flat_tire_repair: { type: Number, min: [0, 'Pricing cannot be negative'], default: 0 },
    fuel_delivery: { type: Number, min: [0, 'Pricing cannot be negative'], default: 0 },
  },
  { _id: false },
);

const partnerProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    businessName: {
      type: String,
      required: [true, 'Business name is required'],
      trim: true,
    },
    ownerName: {
      type: String,
      required: [true, 'Owner name is required'],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone is required'],
      trim: true,
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
    },
    serviceRadius: {
      type: Number,
      required: [true, 'Service radius is required'],
      min: [1, 'Service radius must be at least 1 km'],
    },
    serviceTypes: {
      type: [String],
      enum: ['breakdown_repair', 'towing', 'battery_jump_start', 'flat_tire_repair', 'fuel_delivery'],
      required: [true, 'At least one service type is required'],
      validate: {
        validator: (value) => Array.isArray(value) && value.length > 0,
        message: 'At least one service type is required',
      },
    },
    pricing: {
      type: pricingSchema,
      default: () => ({}),
    },
    experience: {
      type: Number,
      required: [true, 'Experience is required'],
      min: [0, 'Experience cannot be negative'],
    },
    availability: {
      type: String,
      enum: ['available', 'unavailable'],
      default: 'unavailable',
    },
    documents: {
      type: [String],
      default: [],
    },
    verificationStatus: {
      type: String,
      enum: ['pending', 'verified', 'rejected'],
      default: 'pending',
    },
    rating: {
      type: Number,
      default: 0,
      min: [0, 'Rating cannot be negative'],
      max: [5, 'Rating cannot be more than 5'],
    },
    totalJobs: {
      type: Number,
      default: 0,
      min: [0, 'Total jobs cannot be negative'],
    },
  },
  {
    timestamps: {
      createdAt: true,
      updatedAt: true,
    },
  },
);

const PartnerProfile = mongoose.model('PartnerProfile', partnerProfileSchema);

export default PartnerProfile;
