import express from 'express';
import {
  createVehicle,
  deleteVehicle,
  getMyVehicles,
  getVehicleById,
  updateVehicle,
} from '../controllers/vehicleController.js';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';
import validateRequest from '../middleware/validateRequest.js';
import { mongoIdParam, vehicleValidators } from '../middleware/validators.js';

const router = express.Router();

router.use(protect, authorizeRoles('user'));

router.post('/', vehicleValidators, validateRequest, createVehicle);
router.get('/my', getMyVehicles);
router.get('/:id', mongoIdParam('id', 'Vehicle id'), validateRequest, getVehicleById);
router.put('/:id', mongoIdParam('id', 'Vehicle id'), vehicleValidators, validateRequest, updateVehicle);
router.delete('/:id', mongoIdParam('id', 'Vehicle id'), validateRequest, deleteVehicle);

export default router;
