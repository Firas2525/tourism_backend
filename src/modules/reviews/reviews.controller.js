import { asyncHandler } from '../../utils/asyncHandler.js';
import { ApiResponse } from '../../utils/apiResponse.js';
import { HTTP_STATUS } from '../../constants/httpStatusCodes.js';
import * as reviewsService from './reviews.service.js';

export const createReview = asyncHandler(async (req, res) => {
  const { placeId, rating, comment } = req.body;
  const userId = req.user.id || req.user._id;
  const review = await reviewsService.addReview(userId, placeId, Number(rating), comment);
  return ApiResponse.success(res, review, 'Review added successfully', HTTP_STATUS.CREATED);
});

export const listReviews = asyncHandler(async (req, res) => {
  const reviews = await reviewsService.getPlaceReviews(req.params.placeId);
  return ApiResponse.success(res, reviews, 'Reviews retrieved successfully');
});
