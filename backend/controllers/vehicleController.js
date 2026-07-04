import mongoose from 'mongoose';
import Vehicle from '../models/Vehicle.js';
import asyncHandler from '../utils/asyncHandler.js';

const requiredFields = ['vehicleType', 'brand', 'model', 'registrationNumber', 'fuelType', 'year'];
const allowedFuelTypes = ['petrol', 'diesel', 'electric', 'hybrid', 'cng', 'other'];

const cleanString = (value) => (typeof value === 'string' ? value.trim() : '');

const normalizeVehicleInput = (body) => ({
  vehicleType: cleanString(body.vehicleType),
  brand: cleanString(body.brand),
  model: cleanString(body.model),
  registrationNumber: cleanString(body.registrationNumber).toUpperCase(),
  fuelType: cleanString(body.fuelType).toLowerCase(),
  year: body.year === '' || body.year === undefined ? undefined : Number(body.year),
  notes: cleanString(body.notes),
});

const validateVehicleInput = (data, res) => {
  const missingField = requiredFields.find((field) => !data[field]);

  if (missingField) {
    res.status(400);
    throw new Error(`${missingField} is required`);
  }

  if (!allowedFuelTypes.includes(data.fuelType)) {
    res.status(400);
    throw new Error('Fuel type is invalid');
  }

  const currentYear = new Date().getFullYear();

  if (!Number.isInteger(data.year) || data.year < 1900 || data.year > currentYear + 1) {
    res.status(400);
    throw new Error(`Year must be between 1900 and ${currentYear + 1}`);
  }
};

const ensureValidObjectId = (id, res) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400);
    throw new Error('Vehicle id is invalid');
  }
};

const findOwnedVehicle = async (vehicleId, userId, res) => {
  ensureValidObjectId(vehicleId, res);

  const vehicle = await Vehicle.findOne({
    _id: vehicleId,
    user: userId,
  });

  if (!vehicle) {
    res.status(404);
    throw new Error('Vehicle not found');
  }

  return vehicle;
};

const createVehicle = asyncHandler(async (req, res) => {
  const vehicleData = normalizeVehicleInput(req.body);
  validateVehicleInput(vehicleData, res);

  const existingVehicle = await Vehicle.findOne({
    user: req.user._id,
    registrationNumber: vehicleData.registrationNumber,
  });

  if (existingVehicle) {
    res.status(409);
    throw new Error('Registration number already exists for this user');
  }

  const vehicle = await Vehicle.create({
    ...vehicleData,
    user: req.user._id,
  });

  res.status(201).json({ vehicle });
});

const getMyVehicles = asyncHandler(async (req, res) => {
  const vehicles = await Vehicle.find({ user: req.user._id }).sort({ createdAt: -1 });

  res.status(200).json({ vehicles });
});

const getVehicleById = asyncHandler(async (req, res) => {
  const vehicle = await findOwnedVehicle(req.params.id, req.user._id, res);

  res.status(200).json({ vehicle });
});

const updateVehicle = asyncHandler(async (req, res) => {
  const vehicle = await findOwnedVehicle(req.params.id, req.user._id, res);
  const vehicleData = normalizeVehicleInput(req.body);
  validateVehicleInput(vehicleData, res);

  const duplicateVehicle = await Vehicle.findOne({
    _id: { $ne: vehicle._id },
    user: req.user._id,
    registrationNumber: vehicleData.registrationNumber,
  });

  if (duplicateVehicle) {
    res.status(409);
    throw new Error('Registration number already exists for this user');
  }

  Object.assign(vehicle, vehicleData);
  const updatedVehicle = await vehicle.save();

  res.status(200).json({ vehicle: updatedVehicle });
});

const deleteVehicle = asyncHandler(async (req, res) => {
  const vehicle = await findOwnedVehicle(req.params.id, req.user._id, res);

  await vehicle.deleteOne();

  res.status(200).json({
    message: 'Vehicle deleted successfully',
  });
});

export { createVehicle, deleteVehicle, getMyVehicles, getVehicleById, updateVehicle };
