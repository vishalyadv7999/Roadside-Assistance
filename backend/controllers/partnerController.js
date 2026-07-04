import PartnerProfile from '../models/PartnerProfile.js';
import asyncHandler from '../utils/asyncHandler.js';

const allowedServiceTypes = [
  'breakdown_repair',
  'towing',
  'battery_jump_start',
  'flat_tire_repair',
  'fuel_delivery',
];
const allowedAvailability = ['available', 'unavailable'];

const cleanString = (value) => (typeof value === 'string' ? value.trim() : '');
const cleanStringArray = (value) =>
  Array.isArray(value)
    ? value.map((item) => cleanString(item)).filter(Boolean)
    : [];
const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const normalizePricing = (pricing = {}) =>
  allowedServiceTypes.reduce((accumulator, serviceType) => {
    const rawValue = pricing[serviceType];
    accumulator[serviceType] = rawValue === '' || rawValue === undefined || rawValue === null ? 0 : Number(rawValue);
    return accumulator;
  }, {});

const normalizeProfileInput = (body) => ({
  businessName: cleanString(body.businessName),
  ownerName: cleanString(body.ownerName),
  phone: cleanString(body.phone),
  city: cleanString(body.city),
  serviceRadius: body.serviceRadius === '' || body.serviceRadius === undefined ? undefined : Number(body.serviceRadius),
  serviceTypes: [...new Set(cleanStringArray(body.serviceTypes))],
  pricing: normalizePricing(body.pricing),
  experience: body.experience === '' || body.experience === undefined ? undefined : Number(body.experience),
  documents: cleanStringArray(body.documents),
});

const validateProfileInput = (data, res) => {
  if (!data.businessName) {
    res.status(400);
    throw new Error('Business name is required');
  }

  if (!data.ownerName) {
    res.status(400);
    throw new Error('Owner name is required');
  }

  if (!data.phone) {
    res.status(400);
    throw new Error('Phone is required');
  }

  if (!data.city) {
    res.status(400);
    throw new Error('City is required');
  }

  if (!Number.isFinite(data.serviceRadius) || data.serviceRadius < 1) {
    res.status(400);
    throw new Error('Service radius must be at least 1 km');
  }

  if (data.serviceTypes.length === 0) {
    res.status(400);
    throw new Error('At least one service type is required');
  }

  const invalidServiceType = data.serviceTypes.find((serviceType) => !allowedServiceTypes.includes(serviceType));

  if (invalidServiceType) {
    res.status(400);
    throw new Error('Service type is invalid');
  }

  if (!Number.isFinite(data.experience) || data.experience < 0) {
    res.status(400);
    throw new Error('Experience cannot be negative');
  }

  const invalidPricing = data.serviceTypes.find((serviceType) => {
    const price = data.pricing[serviceType];
    return !Number.isFinite(price) || price < 0;
  });

  if (invalidPricing) {
    res.status(400);
    throw new Error('Pricing must be zero or greater for selected services');
  }
};

const getMyPartnerProfile = asyncHandler(async (req, res) => {
  const profile = await PartnerProfile.findOne({ user: req.user._id });

  if (!profile) {
    res.status(404);
    throw new Error('Partner profile not found');
  }

  res.status(200).json({ profile });
});

const getNearbyPartners = asyncHandler(async (req, res) => {
  const serviceType = cleanString(req.query.serviceType);
  const city = cleanString(req.query.city);
  const latitude = req.query.latitude === undefined || req.query.latitude === '' ? null : Number(req.query.latitude);
  const longitude = req.query.longitude === undefined || req.query.longitude === '' ? null : Number(req.query.longitude);

  if (!allowedServiceTypes.includes(serviceType)) {
    res.status(400);
    throw new Error('Service type is invalid');
  }

  if (!city) {
    res.status(400);
    throw new Error('City is required');
  }

  if (latitude !== null && !Number.isFinite(latitude)) {
    res.status(400);
    throw new Error('Latitude is invalid');
  }

  if (longitude !== null && !Number.isFinite(longitude)) {
    res.status(400);
    throw new Error('Longitude is invalid');
  }

  const partners = await PartnerProfile.find({
    verificationStatus: 'verified',
    availability: 'available',
    serviceTypes: serviceType,
    city: new RegExp(`^${escapeRegExp(city)}$`, 'i'),
    [`pricing.${serviceType}`]: { $gt: 0 },
  }).sort({ rating: -1, totalJobs: -1, createdAt: -1 });

  const nearbyPartners = partners.map((partner) => ({
    partnerId: partner._id,
    userId: partner.user,
    businessName: partner.businessName,
    ownerName: partner.ownerName,
    phone: partner.phone,
    city: partner.city,
    serviceTypes: partner.serviceTypes,
    selectedServicePrice: partner.pricing?.[serviceType] || 0,
    rating: partner.rating,
    totalJobs: partner.totalJobs,
    estimatedArrivalTime: '25-35 mins',
    distance: 'Distance calculation pending',
  }));

  res.status(200).json({
    partners: nearbyPartners,
    mapReady: Boolean(latitude !== null && longitude !== null),
  });
});

const createPartnerProfile = asyncHandler(async (req, res) => {
  const existingProfile = await PartnerProfile.findOne({ user: req.user._id });

  if (existingProfile) {
    res.status(409);
    throw new Error('Partner profile already exists');
  }

  const profileData = normalizeProfileInput(req.body);
  validateProfileInput(profileData, res);

  const profile = await PartnerProfile.create({
    ...profileData,
    user: req.user._id,
    availability: 'unavailable',
    verificationStatus: 'pending',
  });

  res.status(201).json({ profile });
});

const updatePartnerProfile = asyncHandler(async (req, res) => {
  const profile = await PartnerProfile.findOne({ user: req.user._id });

  if (!profile) {
    res.status(404);
    throw new Error('Partner profile not found');
  }

  const profileData = normalizeProfileInput(req.body);
  validateProfileInput(profileData, res);

  Object.assign(profile, profileData);
  const updatedProfile = await profile.save();

  res.status(200).json({ profile: updatedProfile });
});

const updateAvailability = asyncHandler(async (req, res) => {
  const availability = cleanString(req.body.availability);

  if (!allowedAvailability.includes(availability)) {
    res.status(400);
    throw new Error('Availability is invalid');
  }

  const profile = await PartnerProfile.findOne({ user: req.user._id });

  if (!profile) {
    res.status(404);
    throw new Error('Partner profile not found');
  }

  if (profile.verificationStatus !== 'verified' && availability === 'available') {
    res.status(403);
    throw new Error('Partner must be verified before becoming available for jobs');
  }

  profile.availability = availability;
  const updatedProfile = await profile.save();

  res.status(200).json({ profile: updatedProfile });
});

export { createPartnerProfile, getMyPartnerProfile, getNearbyPartners, updateAvailability, updatePartnerProfile };
