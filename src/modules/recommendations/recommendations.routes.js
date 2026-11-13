import express from 'express';
import * as recommendationController from './recommendations.controller.js';

const router = express.Router();

router.post('/evaluate', recommendationController.getAIRecommendation);

export default router;

