import { asyncHandler } from '../../utils/asyncHandler.js';
import { ApiResponse } from '../../utils/apiResponse.js';
import * as recommendationService from './recommendations.service.js';

export const getAIRecommendation = asyncHandler(async (req, res) => {
  const { placeIds, preferences } = req.body;
  const userLat = parseFloat(req.body.latitude) || (req.user ? req.user.latitude : 31.2001);
  const userLon = parseFloat(req.body.longitude) || (req.user ? req.user.longitude : 29.9187);

  const recommendation = await recommendationService.evaluateAndRecommend({
    userLat,
    userLon,
    placeIds,
    preferences,
  });

  return ApiResponse.success(res, recommendation, 'AI Recommendation generated successfully');
});

