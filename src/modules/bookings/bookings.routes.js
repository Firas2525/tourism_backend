import express from 'express';
import * as bookingsController from './bookings.controller.js';
import { protect, restrictTo } from '../../middlewares/auth.middleware.js';
import { ROLES } from '../../constants/roles.js';

const router = express.Router();

router.use(protect);

router.post('/', bookingsController.createBooking);
router.get('/my-bookings', bookingsController.getMyBookings);
router.get('/', restrictTo(ROLES.ADMIN), bookingsController.listAllBookings);

export default router;

