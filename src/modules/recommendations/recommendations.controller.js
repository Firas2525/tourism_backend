import { asyncHandler } from '../../utils/asyncHandler.js';
import { ApiResponse } from '../../utils/apiResponse.js';
import { extractLangFromReq } from '../../utils/localization.js';
import * as recommendationService from './recommendations.service.js';

export const getAIRecommendation = asyncHandler(async (req, res) => {
  const { placeIds, preferences } = req.body;
  const lang = extractLangFromReq(req);

  const parsedLat = req.body.latitude !== undefined ? parseFloat(req.body.latitude) : NaN;
  const parsedLon = req.body.longitude !== undefined ? parseFloat(req.body.longitude) : NaN;
  const userLat = !isNaN(parsedLat) ? parsedLat : null;
  const userLon = !isNaN(parsedLon) ? parsedLon : null;

  const recommendation = await recommendationService.evaluateAndRecommend({
    userLat,
    userLon,
    placeIds,
    preferences,
    lang,
  });

  return ApiResponse.success(res, recommendation, 'AI Recommendation generated successfully');
});
