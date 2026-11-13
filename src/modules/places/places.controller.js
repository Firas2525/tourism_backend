import { asyncHandler } from '../../utils/asyncHandler.js';
import { ApiResponse } from '../../utils/apiResponse.js';
import { HTTP_STATUS } from '../../constants/httpStatusCodes.js';
import * as placesService from './places.service.js';

export const listPlaces = asyncHandler(async (req, res) => {
  const { category, search } = req.query;
  const places = await placesService.getAllPlaces({ category, search });
  return ApiResponse.success(res, places, 'Places retrieved successfully');
});

export const getNearby = asyncHandler(async (req, res) => {
  const lat = parseFloat(req.query.lat) || (req.user ? req.user.latitude : 31.2001);
  const lon = parseFloat(req.query.lon) || (req.user ? req.user.longitude : 29.9187);
  const maxDistance = parseFloat(req.query.maxDistance) || 50;

  const places = await placesService.getNearbyPlaces(lat, lon, maxDistance);
  return ApiResponse.success(res, places, 'Nearby places retrieved successfully');
});

export const getPlace = asyncHandler(async (req, res) => {
  const place = await placesService.getPlaceById(req.params.id);
  return ApiResponse.success(res, place, 'Place details retrieved successfully');
});

export const createPlace = asyncHandler(async (req, res) => {
  const place = await placesService.createPlace(req.body);
  return ApiResponse.success(res, place, 'Place created successfully', HTTP_STATUS.CREATED);
});

export const updatePlace = asyncHandler(async (req, res) => {
  const place = await placesService.updatePlace(req.params.id, req.body);
  return ApiResponse.success(res, place, 'Place updated successfully');
});

export const deletePlace = asyncHandler(async (req, res) => {
  await placesService.deletePlace(req.params.id);
  return ApiResponse.success(res, null, 'Place deleted successfully');
});

