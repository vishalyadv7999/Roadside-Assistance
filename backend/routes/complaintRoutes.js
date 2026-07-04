import express from 'express';
import { createComplaint } from '../controllers/postServiceController.js';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';
import validateRequest from '../middleware/validateRequest.js';
import { complaintValidators } from '../middleware/validators.js';

const router = express.Router();

router.use(protect);
router.post('/', authorizeRoles('user'), complaintValidators, validateRequest, createComplaint);

export default router;
