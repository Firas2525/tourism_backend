import { asyncHandler } from '../../utils/asyncHandler.js';
import { ApiResponse } from '../../utils/apiResponse.js';
import { extractLangFromReq } from '../../utils/localization.js';
import * as favoritesService from './favorites.service.js';

export const toggle = asyncHandler(async (req, res) => {
  const { placeId } = req.body;
  const userId = req.user.id || req.user._id;
  const result = await favoritesService.toggleFavorite(userId, placeId);
  return ApiResponse.success(res, result, result.message);
});

export const getFavorites = asyncHandler(async (req, res) => {
  const userId = req.user.id || req.user._id;
  const lang = extractLangFromReq(req);
  const places = await favoritesService.getUserFavorites(userId, lang);
  return ApiResponse.success(res, places, 'Favorites retrieved successfully');
});
