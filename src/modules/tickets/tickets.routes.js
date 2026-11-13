import express from 'express';
import * as ticketsController from './tickets.controller.js';
import { protect, restrictTo } from '../../middlewares/auth.middleware.js';
import { ROLES } from '../../constants/roles.js';

const router = express.Router();

router.use(protect);

router.get('/my-tickets', ticketsController.getMyTickets);
// Validation is only available to Admin / Ticket Gates
router.post('/validate', restrictTo(ROLES.ADMIN), ticketsController.validateTicket);

export default router;

