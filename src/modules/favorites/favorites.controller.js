import { asyncHandler } from '../../utils/asyncHandler.js';
import { ApiResponse } from '../../utils/apiResponse.js';
import * as favoritesService from './favorites.service.js';

export const toggle = asyncHandler(async (req, res) => {
  const { placeId } = req.body;
  const result = await favoritesService.toggleFavorite(req.user._id, placeId);
  return ApiResponse.success(res, result, result.message);
});

export const getFavorites = asyncHandler(async (req, res) => {
  const places = await favoritesService.getUserFavorites(req.user._id);
  return ApiResponse.success(res, places, 'Favorites retrieved successfully');
});
