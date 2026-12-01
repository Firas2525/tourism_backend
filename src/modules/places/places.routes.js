import express from 'express';
import * as placesController from './places.controller.js';
import { protect, restrictTo } from '../../middlewares/auth.middleware.js';
import { ROLES } from '../../constants/roles.js';

const router = express.Router();

router.get('/', placesController.listPlaces);
router.get('/nearby', placesController.getNearby);
router.get('/:id', placesController.getPlace);

// Admin-protected routes
router.use(protect);
router.post('/', restrictTo(ROLES.ADMIN), placesController.createPlace);
router.put('/:id', restrictTo(ROLES.ADMIN), placesController.updatePlace);
router.patch('/:id', restrictTo(ROLES.ADMIN), placesController.updatePlace);
router.delete('/:id', restrictTo(ROLES.ADMIN), placesController.deletePlace);

export default router;

