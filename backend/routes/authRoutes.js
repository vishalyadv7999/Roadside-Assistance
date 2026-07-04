import express from 'express';
import { getMe, loginUser, registerUser } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import validateRequest from '../middleware/validateRequest.js';
import { loginValidators, registerValidators } from '../middleware/validators.js';

const router = express.Router();

router.post('/register', registerValidators, validateRequest, registerUser);
router.post('/login', loginValidators, validateRequest, loginUser);
router.get('/me', protect, getMe);

export default router;
