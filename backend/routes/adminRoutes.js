import express from 'express';
import {
  getComplaints,
  getLiveRequests,
  getPartners,
  getReports,
  getRequests,
  getUsers,
  rejectPartner,
  verifyPartner,
} from '../controllers/adminController.js';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';
import validateRequest from '../middleware/validateRequest.js';
import { mongoIdParam, paginationQuery } from '../middleware/validators.js';

const router = express.Router();

router.use(protect);
router.use(authorizeRoles('admin'));

router.get('/users', paginationQuery, validateRequest, getUsers);
router.get('/partners', paginationQuery, validateRequest, getPartners);
router.put('/partners/:id/verify', mongoIdParam('id', 'Partner profile id'), validateRequest, verifyPartner);
router.put('/partners/:id/reject', mongoIdParam('id', 'Partner profile id'), validateRequest, rejectPartner);
router.get('/requests', paginationQuery, validateRequest, getRequests);
router.get('/reports', getReports);
router.get('/live-requests', paginationQuery, validateRequest, getLiveRequests);
router.get('/complaints', paginationQuery, validateRequest, getComplaints);

export default router;
