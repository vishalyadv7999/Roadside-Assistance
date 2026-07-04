import express from 'express';
import {
  createPartnerProfile,
  getMyPartnerProfile,
  getNearbyPartners,
  updateAvailability,
  updatePartnerProfile,
} from '../controllers/partnerController.js';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';
import validateRequest from '../middleware/validateRequest.js';
import {
  availabilityValidators,
  nearbyPartnerValidators,
  partnerProfileValidators,
} from '../middleware/validators.js';

const router = express.Router();

router.get('/nearby', protect, authorizeRoles('user'), nearbyPartnerValidators, validateRequest, getNearbyPartners);

router.use(protect, authorizeRoles('partner'));

router.post('/profile', partnerProfileValidators, validateRequest, createPartnerProfile);
router.get('/profile', getMyPartnerProfile);
router.put('/profile', partnerProfileValidators, validateRequest, updatePartnerProfile);
router.put('/availability', availabilityValidators, validateRequest, updateAvailability);

export default router;
