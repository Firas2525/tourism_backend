import express from 'express';
import * as usersController from './users.controller.js';
import { protect, restrictTo } from '../../middlewares/auth.middleware.js';
import { ROLES } from '../../constants/roles.js';

const router = express.Router();

router.use(protect);

router.get('/profile', usersController.getProfile);
router.patch('/location', usersController.updateCoordinates);
router.get('/', restrictTo(ROLES.ADMIN), usersController.listAllUsers);

export default router;
