import express from 'express';
import {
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
} from '../controllers/requestController.js';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';
import validateRequest from '../middleware/validateRequest.js';
import {
  locationValidators,
  mongoIdParam,
  requestValidators,
  statusUpdateValidators,
} from '../middleware/validators.js';

const router = express.Router();

router.use(protect);

router.post('/', authorizeRoles('user'), requestValidators, validateRequest, createRequest);
router.get('/my', authorizeRoles('user'), getMyRequests);
router.get('/partner/jobs', authorizeRoles('partner'), getPartnerJobs);
router.put(
  '/:id/assign/:partnerId',
  authorizeRoles('user'),
  mongoIdParam('id', 'Request id'),
  mongoIdParam('partnerId', 'Partner id'),
  validateRequest,
  assignPartner,
);
router.put('/:id/cancel', authorizeRoles('user'), mongoIdParam('id', 'Request id'), validateRequest, cancelRequest);
router.put('/:id/accept', authorizeRoles('partner'), mongoIdParam('id', 'Request id'), validateRequest, acceptRequest);
router.put('/:id/reject', authorizeRoles('partner'), mongoIdParam('id', 'Request id'), validateRequest, rejectRequest);
router.put(
  '/:id/status',
  authorizeRoles('partner'),
  mongoIdParam('id', 'Request id'),
  statusUpdateValidators,
  validateRequest,
  updateRequestStatus,
);
router.put(
  '/:id/location',
  authorizeRoles('partner'),
  mongoIdParam('id', 'Request id'),
  locationValidators,
  validateRequest,
  updateMechanicLocation,
);
router.get('/:id', authorizeRoles('user', 'admin'), mongoIdParam('id', 'Request id'), validateRequest, getRequestById);

export default router;
