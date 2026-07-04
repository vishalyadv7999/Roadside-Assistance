import { body, param, query } from 'express-validator';

const serviceTypes = ['breakdown_repair', 'towing', 'battery_jump_start', 'flat_tire_repair', 'fuel_delivery'];
const fuelTypes = ['petrol', 'diesel', 'electric', 'hybrid', 'cng', 'other'];
const availabilityValues = ['available', 'unavailable'];
const requestStatusUpdates = ['on_the_way', 'in_progress', 'completed'];

const mongoIdParam = (name, label = 'Id') => param(name).isMongoId().withMessage(`${label} is invalid`);

const paginationQuery = [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be at least 1'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
];

const registerValidators = [
  body('name').isString().trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().normalizeEmail().withMessage('Email is invalid'),
  body('phone').isString().trim().notEmpty().withMessage('Phone is required'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  body('role').optional().isIn(['user', 'partner']).withMessage('Only user and partner accounts can register here'),
];

const loginValidators = [
  body('email').isEmail().normalizeEmail().withMessage('Email is invalid'),
  body('password').isString().notEmpty().withMessage('Password is required'),
];

const vehicleValidators = [
  body('vehicleType').isString().trim().notEmpty().withMessage('Vehicle type is required'),
  body('brand').isString().trim().notEmpty().withMessage('Brand is required'),
  body('model').isString().trim().notEmpty().withMessage('Model is required'),
  body('registrationNumber').isString().trim().notEmpty().withMessage('Registration number is required'),
  body('fuelType').isIn(fuelTypes).withMessage('Fuel type is invalid'),
  body('year').isInt({ min: 1900, max: new Date().getFullYear() + 1 }).withMessage('Vehicle year is invalid'),
  body('notes').optional({ nullable: true }).isString().withMessage('Notes must be text'),
];

const requestValidators = [
  body('vehicle').isMongoId().withMessage('Vehicle id is invalid'),
  body('serviceType').isIn(serviceTypes).withMessage('Service type is invalid'),
  body('description').optional({ nullable: true }).isString().withMessage('Description must be text'),
  body('address').isString().trim().notEmpty().withMessage('Address is required'),
  body('city').isString().trim().notEmpty().withMessage('City is required'),
  body('latitude').optional({ nullable: true, checkFalsy: true }).isFloat({ min: -90, max: 90 }).withMessage('Latitude must be between -90 and 90'),
  body('longitude').optional({ nullable: true, checkFalsy: true }).isFloat({ min: -180, max: 180 }).withMessage('Longitude must be between -180 and 180'),
];

const statusUpdateValidators = [
  body('status').isIn(requestStatusUpdates).withMessage('Request status is invalid'),
];

const locationValidators = [
  body('latitude').isFloat({ min: -90, max: 90 }).withMessage('Latitude must be between -90 and 90'),
  body('longitude').isFloat({ min: -180, max: 180 }).withMessage('Longitude must be between -180 and 180'),
  body('address').optional({ nullable: true }).isString().withMessage('Address must be text'),
];

const partnerProfileValidators = [
  body('businessName').isString().trim().notEmpty().withMessage('Business name is required'),
  body('ownerName').isString().trim().notEmpty().withMessage('Owner name is required'),
  body('phone').isString().trim().notEmpty().withMessage('Phone is required'),
  body('city').isString().trim().notEmpty().withMessage('City is required'),
  body('serviceRadius').isFloat({ min: 1 }).withMessage('Service radius must be at least 1 km'),
  body('serviceTypes').isArray({ min: 1 }).withMessage('At least one service type is required'),
  body('serviceTypes.*').isIn(serviceTypes).withMessage('Service type is invalid'),
  body('pricing').isObject().withMessage('Pricing is required'),
  ...serviceTypes.map((serviceType) =>
    body(`pricing.${serviceType}`).optional({ nullable: true, checkFalsy: true }).isFloat({ min: 0 }).withMessage('Pricing cannot be negative'),
  ),
  body('experience').isFloat({ min: 0 }).withMessage('Experience cannot be negative'),
  body('documents').optional().isArray().withMessage('Documents must be a list'),
  body('documents.*').optional().isString().withMessage('Document entries must be text'),
];

const availabilityValidators = [
  body('availability').isIn(availabilityValues).withMessage('Availability is invalid'),
];

const nearbyPartnerValidators = [
  query('serviceType').isIn(serviceTypes).withMessage('Service type is invalid'),
  query('city').isString().trim().notEmpty().withMessage('City is required'),
  query('latitude').optional({ nullable: true, checkFalsy: true }).isFloat().withMessage('Latitude is invalid'),
  query('longitude').optional({ nullable: true, checkFalsy: true }).isFloat().withMessage('Longitude is invalid'),
];

const reviewValidators = [
  body('request').isMongoId().withMessage('Request id is invalid'),
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('comment').optional({ nullable: true }).isString().withMessage('Comment must be text'),
];

const complaintValidators = [
  body('request').isMongoId().withMessage('Request id is invalid'),
  body('subject').isString().trim().notEmpty().withMessage('Subject is required'),
  body('description').isString().trim().notEmpty().withMessage('Description is required'),
];

export {
  availabilityValidators,
  complaintValidators,
  locationValidators,
  loginValidators,
  mongoIdParam,
  nearbyPartnerValidators,
  paginationQuery,
  partnerProfileValidators,
  registerValidators,
  requestValidators,
  reviewValidators,
  statusUpdateValidators,
  vehicleValidators,
};
