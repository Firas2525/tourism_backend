import { asyncHandler } from '../../utils/asyncHandler.js';
import { ApiResponse } from '../../utils/apiResponse.js';
import * as usersService from './users.service.js';

export const getProfile = asyncHandler(async (req, res) => {
  const user = await usersService.getUserById(req.user._id);
  return ApiResponse.success(res, user, 'Profile retrieved successfully');
});

export const updateCoordinates = asyncHandler(async (req, res) => {
  const { latitude, longitude } = req.body;
  const user = await usersService.updateLocation(req.user._id, latitude, longitude);
  return ApiResponse.success(res, user, 'User coordinates updated successfully');
});

export const listAllUsers = asyncHandler(async (req, res) => {
  const users = await usersService.getAllUsers();
  return ApiResponse.success(res, users, 'Users retrieved successfully');
});

