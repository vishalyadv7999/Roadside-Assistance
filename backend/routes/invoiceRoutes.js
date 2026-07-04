import express from 'express';
import { getInvoice } from '../controllers/postServiceController.js';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';
import validateRequest from '../middleware/validateRequest.js';
import { mongoIdParam } from '../middleware/validators.js';

const router = express.Router();

router.use(protect);
router.get('/:requestId', authorizeRoles('user'), mongoIdParam('requestId', 'Request id'), validateRequest, getInvoice);

export default router;
