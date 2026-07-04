import mongoose from 'mongoose';
import PartnerProfile from '../models/PartnerProfile.js';
import ServiceRequest from '../models/ServiceRequest.js';
import Vehicle from '../models/Vehicle.js';
import asyncHandler from '../utils/asyncHandler.js';

const allowedServiceTypes = [
  'breakdown_repair',
  'towing',
  'battery_jump_start',
  'flat_tire_repair',
  'fuel_delivery',
];
const cancellableStatuses = ['pending', 'assigned'];
const assignableStatuses = ['pending', 'assigned'];
const partnerStatusTransitions = {
  accepted: 'on_the_way',
  on_the_way: 'in_progress',
  in_progress: 'completed',
};
const locationUpdatableStatuses = ['accepted', 'on_the_way', 'in_progress'];

const cleanString = (value) => (typeof value === 'string' ? value.trim() : '');
const optionalNumber = (value) => {
  if (value === '' || value === null || value === undefined) {
    return null;
  }

  return Number(value);
};

const normalizeRequestInput = (body) => ({
  vehicle: cleanString(body.vehicle),
  serviceType: cleanString(body.serviceType),
  description: cleanString(body.description),
  address: cleanString(body.address),
  city: cleanString(body.city),
  latitude: optionalNumber(body.latitude),
  longitude: optionalNumber(body.longitude),
});

const normalizeLocationInput = (body) => ({
  latitude: optionalNumber(body.latitude),
  longitude: optionalNumber(body.longitude),
  address: cleanString(body.address),
});

const ensureValidObjectId = (id, label, res) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400);
    throw new Error(`${label} is invalid`);
  }
};

const validateRequestInput = (data, res) => {
  if (!data.vehicle) {
    res.status(400);
    throw new Error('Vehicle is required');
  }

  ensureValidObjectId(data.vehicle, 'Vehicle id', res);

  if (!allowedServiceTypes.includes(data.serviceType)) {
    res.status(400);
    throw new Error('Service type is invalid');
  }

  if (!data.address) {
    res.status(400);
    throw new Error('Address is required');
  }

  if (!data.city) {
    res.status(400);
    throw new Error('City is required');
  }

  if (data.latitude !== null && (!Number.isFinite(data.latitude) || data.latitude < -90 || data.latitude > 90)) {
    res.status(400);
    throw new Error('Latitude must be between -90 and 90');
  }

  if (data.longitude !== null && (!Number.isFinite(data.longitude) || data.longitude < -180 || data.longitude > 180)) {
    res.status(400);
    throw new Error('Longitude must be between -180 and 180');
  }
};

const validateLocationInput = (data, res) => {
  if (data.latitude === null || !Number.isFinite(data.latitude) || data.latitude < -90 || data.latitude > 90) {
    res.status(400);
    throw new Error('Latitude must be between -90 and 90');
  }

  if (data.longitude === null || !Number.isFinite(data.longitude) || data.longitude < -180 || data.longitude > 180) {
    res.status(400);
    throw new Error('Longitude must be between -180 and 180');
  }
};

const findOwnedRequest = async (requestId, userId, res) => {
  ensureValidObjectId(requestId, 'Request id', res);

  const request = await ServiceRequest.findOne({
    _id: requestId,
    user: userId,
  })
    .populate('vehicle')
    .populate('assignedPartner', 'name email phone role');

  if (!request) {
    res.status(404);
    throw new Error('Request not found');
  }

  return request;
};

const populateRequestDetails = (request) =>
  request.populate([
    { path: 'vehicle' },
    { path: 'user', select: 'name email phone role' },
    { path: 'assignedPartner', select: 'name email phone role' },
  ]);

const emitRequestEvent = (req, eventName, request) => {
  const io = req.app.get('io');

  if (!io) {
    return;
  }

  const payload = {
    requestId: request._id,
    status: request.status,
    mechanicLocation: request.mechanicLocation,
    request,
  };

  io.to(`request:${request._id}`).emit(eventName, payload);
  io.to(`request:${request._id}`).emit('request:updated', payload);
};

const createRequest = asyncHandler(async (req, res) => {
  const requestData = normalizeRequestInput(req.body);
  validateRequestInput(requestData, res);

  const vehicle = await Vehicle.findOne({
    _id: requestData.vehicle,
    user: req.user._id,
  });

  if (!vehicle) {
    res.status(404);
    throw new Error('Vehicle not found');
  }

  const request = await ServiceRequest.create({
    ...requestData,
    user: req.user._id,
    status: 'pending',
  });

  const populatedRequest = await ServiceRequest.findById(request._id).populate('vehicle');

  res.status(201).json({ request: populatedRequest });
});

const getMyRequests = asyncHandler(async (req, res) => {
  const requests = await ServiceRequest.find({ user: req.user._id })
    .populate('vehicle')
    .populate('assignedPartner', 'name email phone role')
    .sort({ createdAt: -1 });

  res.status(200).json({ requests });
});

const getRequestById = asyncHandler(async (req, res) => {
  ensureValidObjectId(req.params.id, 'Request id', res);

  const request =
    req.user.role === 'admin'
      ? await ServiceRequest.findById(req.params.id)
          .populate('vehicle')
          .populate('user', 'name email phone role')
          .populate('assignedPartner', 'name email phone role')
      : await findOwnedRequest(req.params.id, req.user._id, res);

  if (!request) {
    res.status(404);
    throw new Error('Request not found');
  }

  res.status(200).json({ request });
});

const assignPartner = asyncHandler(async (req, res) => {
  const request = await findOwnedRequest(req.params.id, req.user._id, res);
  const partnerId = cleanString(req.params.partnerId);

  ensureValidObjectId(partnerId, 'Partner id', res);

  if (!assignableStatuses.includes(request.status)) {
    res.status(400);
    throw new Error('Only pending or assigned requests can be assigned to a partner');
  }

  const partnerProfile = await PartnerProfile.findOne({
    $or: [{ _id: partnerId }, { user: partnerId }],
  });

  if (!partnerProfile) {
    res.status(404);
    throw new Error('Partner profile not found');
  }

  if (partnerProfile.verificationStatus !== 'verified') {
    res.status(400);
    throw new Error('Only verified partners can be assigned');
  }

  if (partnerProfile.availability !== 'available') {
    res.status(400);
    throw new Error('Only available partners can be assigned');
  }

  if (!partnerProfile.serviceTypes.includes(request.serviceType)) {
    res.status(400);
    throw new Error('Partner does not provide the selected service');
  }

  const selectedPrice = partnerProfile.pricing?.[request.serviceType] || 0;

  if (!Number.isFinite(selectedPrice) || selectedPrice <= 0) {
    res.status(400);
    throw new Error('Partner pricing is not available for the selected service');
  }

  request.assignedPartner = partnerProfile.user;
  request.price = selectedPrice;
  request.status = 'assigned';
  const updatedRequest = await request.save();
  await populateRequestDetails(updatedRequest);
  emitRequestEvent(req, 'request:status_updated', updatedRequest);

  res.status(200).json({ request: updatedRequest });
});

const getPartnerJobs = asyncHandler(async (req, res) => {
  const requests = await ServiceRequest.find({ assignedPartner: req.user._id })
    .populate('vehicle')
    .populate('user', 'name email phone role')
    .populate('assignedPartner', 'name email phone role')
    .sort({ updatedAt: -1 });

  res.status(200).json({ requests });
});

const acceptRequest = asyncHandler(async (req, res) => {
  ensureValidObjectId(req.params.id, 'Request id', res);

  const request = await ServiceRequest.findOne({
    _id: req.params.id,
    assignedPartner: req.user._id,
  });

  if (!request) {
    res.status(404);
    throw new Error('Assigned request not found');
  }

  if (request.status !== 'assigned') {
    res.status(400);
    throw new Error('Only assigned requests can be accepted');
  }

  request.status = 'accepted';
  const updatedRequest = await request.save();
  await populateRequestDetails(updatedRequest);
  emitRequestEvent(req, 'request:status_updated', updatedRequest);

  res.status(200).json({ request: updatedRequest });
});

const rejectRequest = asyncHandler(async (req, res) => {
  ensureValidObjectId(req.params.id, 'Request id', res);

  const request = await ServiceRequest.findOne({
    _id: req.params.id,
    assignedPartner: req.user._id,
  });

  if (!request) {
    res.status(404);
    throw new Error('Assigned request not found');
  }

  if (request.status !== 'assigned') {
    res.status(400);
    throw new Error('Only assigned requests can be rejected');
  }

  request.status = 'pending';
  request.assignedPartner = null;
  request.price = 0;
  const updatedRequest = await request.save();
  await populateRequestDetails(updatedRequest);
  emitRequestEvent(req, 'request:status_updated', updatedRequest);

  res.status(200).json({ request: updatedRequest });
});

const updateRequestStatus = asyncHandler(async (req, res) => {
  const nextStatus = cleanString(req.body.status);
  ensureValidObjectId(req.params.id, 'Request id', res);

  const request = await ServiceRequest.findOne({
    _id: req.params.id,
    assignedPartner: req.user._id,
  });

  if (!request) {
    res.status(404);
    throw new Error('Assigned request not found');
  }

  const allowedNextStatus = partnerStatusTransitions[request.status];

  if (!allowedNextStatus) {
    res.status(400);
    throw new Error('Request status cannot be updated from its current state');
  }

  if (nextStatus !== allowedNextStatus) {
    res.status(400);
    throw new Error(`Invalid status transition. Next status must be ${allowedNextStatus}`);
  }

  request.status = nextStatus;
  const updatedRequest = await request.save();

  if (nextStatus === 'completed') {
    await PartnerProfile.findOneAndUpdate(
      { user: req.user._id },
      { $inc: { totalJobs: 1 } },
    );
  }

  await populateRequestDetails(updatedRequest);
  emitRequestEvent(req, 'request:status_updated', updatedRequest);

  res.status(200).json({ request: updatedRequest });
});

const updateMechanicLocation = asyncHandler(async (req, res) => {
  ensureValidObjectId(req.params.id, 'Request id', res);
  const locationData = normalizeLocationInput(req.body);
  validateLocationInput(locationData, res);

  const request = await ServiceRequest.findOne({
    _id: req.params.id,
    assignedPartner: req.user._id,
  });

  if (!request) {
    res.status(404);
    throw new Error('Assigned request not found');
  }

  if (!locationUpdatableStatuses.includes(request.status)) {
    res.status(400);
    throw new Error('Location can be updated only for active accepted jobs');
  }

  request.mechanicLocation = {
    latitude: locationData.latitude,
    longitude: locationData.longitude,
    address: locationData.address,
    updatedAt: new Date(),
  };

  const updatedRequest = await request.save();
  await populateRequestDetails(updatedRequest);
  emitRequestEvent(req, 'request:location_updated', updatedRequest);

  res.status(200).json({ request: updatedRequest });
});

const cancelRequest = asyncHandler(async (req, res) => {
  const request = await findOwnedRequest(req.params.id, req.user._id, res);

  if (!cancellableStatuses.includes(request.status)) {
    res.status(400);
    throw new Error('Only pending or assigned requests can be cancelled');
  }

  request.status = 'cancelled';
  const updatedRequest = await request.save();
  await updatedRequest.populate('vehicle');
  emitRequestEvent(req, 'request:status_updated', updatedRequest);

  res.status(200).json({ request: updatedRequest });
});

export {
  acceptRequest,
  assignPartner,
  cancelRequest,
  createRequest,
  getMyRequests,
  getPartnerJobs,
  getRequestById,
  rejectRequest,
  updateMechanicLocation,
  updateRequestStatus,
};
