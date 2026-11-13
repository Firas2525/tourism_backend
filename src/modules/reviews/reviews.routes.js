import express from 'express';
import * as reviewsController from './reviews.controller.js';
import { protect } from '../../middlewares/auth.middleware.js';

const router = express.Router();

router.get('/place/:placeId', reviewsController.listReviews);
router.post('/', protect, reviewsController.createReview);

export default router;

