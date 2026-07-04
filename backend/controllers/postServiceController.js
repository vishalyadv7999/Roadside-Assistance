import mongoose from 'mongoose';
import Complaint from '../models/Complaint.js';
import PartnerProfile from '../models/PartnerProfile.js';
import Review from '../models/Review.js';
import ServiceRequest from '../models/ServiceRequest.js';
import asyncHandler from '../utils/asyncHandler.js';

const cleanString = (value) => (typeof value === 'string' ? value.trim() : '');

const ensureValidObjectId = (id, label, res) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400);
    throw new Error(`${label} is invalid`);
  }
};

const populateRequestForPostService = (query) =>
  query
    .populate('user', 'name email phone role')
    .populate('vehicle')
    .populate('assignedPartner', 'name email phone role');

const buildInvoice = (request) => ({
  invoiceId: `INV-${String(request._id).slice(-8).toUpperCase()}`,
  userName: request.user?.name || '',
  vehicleDetails: request.vehicle
    ? {
        vehicleType: request.vehicle.vehicleType,
        brand: request.vehicle.brand,
        model: request.vehicle.model,
        registrationNumber: request.vehicle.registrationNumber,
        fuelType: request.vehicle.fuelType,
        year: request.vehicle.year,
      }
    : null,
  partnerDetails: request.assignedPartner
    ? {
        _id: request.assignedPartner._id,
        name: request.assignedPartner.name,
        email: request.assignedPartner.email,
        phone: request.assignedPartner.phone,
      }
    : null,
  serviceType: request.serviceType,
  location: {
    address: request.address,
    city: request.city,
    latitude: request.latitude,
    longitude: request.longitude,
  },
  date: request.updatedAt || request.createdAt,
  price: request.price,
  status: request.status,
  notes: request.description || '',
});

const updatePartnerAverageRating = async (partnerId) => {
  const result = await Review.aggregate([
    { $match: { partner: partnerId } },
    {
      $group: {
        _id: '$partner',
        averageRating: { $avg: '$rating' },
      },
    },
  ]);

  const averageRating = result[0]?.averageRating || 0;
  await PartnerProfile.findOneAndUpdate(
    { user: partnerId },
    { rating: Number(averageRating.toFixed(1)) },
    { new: true },
  );
};

const getMyHistory = asyncHandler(async (req, res) => {
  const requests = await populateRequestForPostService(
    ServiceRequest.find({ user: req.user._id, status: 'completed' }).sort({ updatedAt: -1 }),
  );

  const requestIds = requests.map((request) => request._id);
  const reviews = await Review.find({ request: { $in: requestIds } }).select('request rating comment createdAt');
  const complaints = await Complaint.find({ request: { $in: requestIds }, user: req.user._id }).select('request status subject createdAt');

  const reviewByRequest = new Map(reviews.map((review) => [String(review.request), review]));
  const complaintsByRequest = complaints.reduce((accumulator, complaint) => {
    const requestId = String(complaint.request);
    accumulator.set(requestId, [...(accumulator.get(requestId) || []), complaint]);
    return accumulator;
  }, new Map());

  const history = requests.map((request) => ({
    ...request.toObject(),
    review: reviewByRequest.get(String(request._id)) || null,
    complaints: complaintsByRequest.get(String(request._id)) || [],
  }));

  res.status(200).json({ history });
});

const getInvoice = asyncHandler(async (req, res) => {
  ensureValidObjectId(req.params.requestId, 'Request id', res);

  const request = await populateRequestForPostService(
    ServiceRequest.findOne({
      _id: req.params.requestId,
      user: req.user._id,
    }),
  );

  if (!request) {
    res.status(404);
    throw new Error('Request not found');
  }

  if (request.status !== 'completed') {
    res.status(400);
    throw new Error('Invoice is available only for completed service requests');
  }

  res.status(200).json({ invoice: buildInvoice(request) });
});

const createReview = asyncHandler(async (req, res) => {
  const requestId = cleanString(req.body.request);
  const rating = Number(req.body.rating);
  const comment = cleanString(req.body.comment);

  ensureValidObjectId(requestId, 'Request id', res);

  if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
    res.status(400);
    throw new Error('Rating must be between 1 and 5');
  }

  const request = await ServiceRequest.findOne({
    _id: requestId,
    user: req.user._id,
  });

  if (!request) {
    res.status(404);
    throw new Error('Request not found');
  }

  if (request.status !== 'completed') {
    res.status(400);
    throw new Error('Only completed requests can be reviewed');
  }

  if (!request.assignedPartner) {
    res.status(400);
    throw new Error('Cannot review a request without an assigned partner');
  }

  const existingReview = await Review.findOne({ request: request._id });

  if (existingReview) {
    res.status(409);
    throw new Error('This request has already been reviewed');
  }

  const review = await Review.create({
    user: req.user._id,
    partner: request.assignedPartner,
    request: request._id,
    rating,
    comment,
  });

  await updatePartnerAverageRating(request.assignedPartner);

  res.status(201).json({ review });
});

const getPartnerReviews = asyncHandler(async (req, res) => {
  ensureValidObjectId(req.params.partnerId, 'Partner id', res);

  const reviews = await Review.find({ partner: req.params.partnerId })
    .populate('user', 'name')
    .populate('request', 'serviceType status createdAt')
    .sort({ createdAt: -1 });

  res.status(200).json({ reviews });
});

const createComplaint = asyncHandler(async (req, res) => {
  const requestId = cleanString(req.body.request);
  const subject = cleanString(req.body.subject);
  const description = cleanString(req.body.description);

  ensureValidObjectId(requestId, 'Request id', res);

  if (!subject) {
    res.status(400);
    throw new Error('Subject is required');
  }

  if (!description) {
    res.status(400);
    throw new Error('Description is required');
  }

  const request = await ServiceRequest.findOne({
    _id: requestId,
    user: req.user._id,
  });

  if (!request) {
    res.status(404);
    throw new Error('Request not found');
  }

  const complaint = await Complaint.create({
    user: req.user._id,
    partner: request.assignedPartner || null,
    request: request._id,
    subject,
    description,
  });

  res.status(201).json({ complaint });
});

export {
  createComplaint,
  createReview,
  getInvoice,
  getMyHistory,
  getPartnerReviews,
};
