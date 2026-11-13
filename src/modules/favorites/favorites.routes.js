import express from 'express';
import * as favoritesController from './favorites.controller.js';
import { protect } from '../../middlewares/auth.middleware.js';

const router = express.Router();

router.use(protect);

router.post('/toggle', favoritesController.toggle);
router.get('/', favoritesController.getFavorites);

export default router;
