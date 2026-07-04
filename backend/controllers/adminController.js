import mongoose from 'mongoose';
import Complaint from '../models/Complaint.js';
import PartnerProfile from '../models/PartnerProfile.js';
import ServiceRequest from '../models/ServiceRequest.js';
import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';

const activeRequestStatuses = ['pending', 'assigned', 'accepted', 'on_the_way', 'in_progress'];
const defaultPageSize = 100;

const ensureValidObjectId = (id, label, res) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400);
    throw new Error(`${label} is invalid`);
  }
};

const findPartnerProfile = async (id, res) => {
  ensureValidObjectId(id, 'Partner profile id', res);

  const profile = await PartnerProfile.findOne({
    $or: [{ _id: id }, { user: id }],
  }).populate('user', 'name email phone role isActive createdAt');

  if (!profile) {
    res.status(404);
    throw new Error('Partner profile not found');
  }

  return profile;
};

const getPagination = (query) => {
  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(query.limit) || defaultPageSize, 1), 100);

  return {
    limit,
    page,
    skip: (page - 1) * limit,
  };
};

const paginationMeta = (total, page, limit) => ({
  total,
  page,
  limit,
  totalPages: Math.max(Math.ceil(total / limit), 1),
});

const getUsers = asyncHandler(async (req, res) => {
  const { limit, page, skip } = getPagination(req.query);
  const total = await User.countDocuments({});
  const users = await User.find({})
    .select('-password')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  res.status(200).json({ users, pagination: paginationMeta(total, page, limit) });
});

const getPartners = asyncHandler(async (req, res) => {
  const { limit, page, skip } = getPagination(req.query);
  const total = await PartnerProfile.countDocuments({});
  const partners = await PartnerProfile.find({})
    .populate('user', 'name email phone role isActive createdAt')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  res.status(200).json({ partners, pagination: paginationMeta(total, page, limit) });
});

const verifyPartner = asyncHandler(async (req, res) => {
  const profile = await findPartnerProfile(req.params.id, res);

  profile.verificationStatus = 'verified';
  const updatedProfile = await profile.save();
  await updatedProfile.populate('user', 'name email phone role isActive createdAt');

  res.status(200).json({ profile: updatedProfile });
});

const rejectPartner = asyncHandler(async (req, res) => {
  const profile = await findPartnerProfile(req.params.id, res);

  profile.verificationStatus = 'rejected';
  profile.availability = 'unavailable';
  const updatedProfile = await profile.save();
  await updatedProfile.populate('user', 'name email phone role isActive createdAt');

  res.status(200).json({ profile: updatedProfile });
});

const getRequests = asyncHandler(async (req, res) => {
  const { limit, page, skip } = getPagination(req.query);
  const total = await ServiceRequest.countDocuments({});
  const requests = await ServiceRequest.find({})
    .populate('user', 'name email phone role')
    .populate('vehicle')
    .populate('assignedPartner', 'name email phone role')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  res.status(200).json({ requests, pagination: paginationMeta(total, page, limit) });
});

const getLiveRequests = asyncHandler(async (req, res) => {
  const { limit, page, skip } = getPagination(req.query);
  const filter = { status: { $in: activeRequestStatuses } };
  const total = await ServiceRequest.countDocuments(filter);
  const requests = await ServiceRequest.find(filter)
    .populate('user', 'name email phone role')
    .populate('vehicle')
    .populate('assignedPartner', 'name email phone role')
    .sort({ updatedAt: -1 })
    .skip(skip)
    .limit(limit);

  res.status(200).json({ requests, pagination: paginationMeta(total, page, limit) });
});

const getReports = asyncHandler(async (req, res) => {
  const [
    totalUsers,
    totalPartners,
    verifiedPartners,
    pendingPartners,
    rejectedPartners,
    totalRequests,
    completedRequests,
    cancelledRequests,
    activeRequests,
  ] = await Promise.all([
    User.countDocuments({ role: 'user' }),
    PartnerProfile.countDocuments({}),
    PartnerProfile.countDocuments({ verificationStatus: 'verified' }),
    PartnerProfile.countDocuments({ verificationStatus: 'pending' }),
    PartnerProfile.countDocuments({ verificationStatus: 'rejected' }),
    ServiceRequest.countDocuments({}),
    ServiceRequest.countDocuments({ status: 'completed' }),
    ServiceRequest.countDocuments({ status: 'cancelled' }),
    ServiceRequest.countDocuments({ status: { $in: activeRequestStatuses } }),
  ]);

  res.status(200).json({
    reports: {
      totalUsers,
      totalPartners,
      verifiedPartners,
      pendingPartners,
      rejectedPartners,
      totalRequests,
      completedRequests,
      cancelledRequests,
      activeRequests,
      averageRating: 'Coming soon',
      partnerAcceptanceRate: 'Coming soon',
    },
  });
});

const getComplaints = asyncHandler(async (req, res) => {
  const { limit, page, skip } = getPagination(req.query);
  const total = await Complaint.countDocuments({});
  const complaints = await Complaint.find({})
    .populate('user', 'name email phone role')
    .populate('partner', 'name email phone role')
    .populate({
      path: 'request',
      populate: [
        { path: 'vehicle' },
        { path: 'assignedPartner', select: 'name email phone role' },
      ],
    })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  res.status(200).json({ complaints, pagination: paginationMeta(total, page, limit) });
});

export {
  getComplaints,
  getLiveRequests,
  getPartners,
  getReports,
  getRequests,
  getUsers,
  rejectPartner,
  verifyPartner,
};
