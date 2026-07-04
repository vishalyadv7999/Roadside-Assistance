import express from 'express';
import { getMyHistory } from '../controllers/postServiceController.js';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.get('/my', authorizeRoles('user'), getMyHistory);

export default router;
