import express from 'express';
import { createReview, getPartnerReviews } from '../controllers/postServiceController.js';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';
import validateRequest from '../middleware/validateRequest.js';
import { mongoIdParam, reviewValidators } from '../middleware/validators.js';

const router = express.Router();

router.use(protect);
router.post('/', authorizeRoles('user'), reviewValidators, validateRequest, createReview);
router.get('/partner/:partnerId', mongoIdParam('partnerId', 'Partner id'), validateRequest, getPartnerReviews);

export default router;
