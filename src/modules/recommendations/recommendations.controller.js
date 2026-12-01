import { asyncHandler } from '../../utils/asyncHandler.js';
import { ApiResponse } from '../../utils/apiResponse.js';
import { DEFAULT_SYRIA_LAT, DEFAULT_SYRIA_LON } from '../../config/db.js';
import { extractLangFromReq } from '../../utils/localization.js';
import * as recommendationService from './recommendations.service.js';

export const getAIRecommendation = asyncHandler(async (req, res) => {
  const { placeIds, preferences } = req.body;
  const lang = extractLangFromReq(req);
  const userLat = parseFloat(req.body.latitude) || (req.user ? req.user.latitude : DEFAULT_SYRIA_LAT);
  const userLon = parseFloat(req.body.longitude) || (req.user ? req.user.longitude : DEFAULT_SYRIA_LON);

  const recommendation = await recommendationService.evaluateAndRecommend({
    userLat,
    userLon,
    placeIds,
    preferences,
    lang,
  });

  return ApiResponse.success(res, recommendation, 'AI Recommendation generated successfully');
});
