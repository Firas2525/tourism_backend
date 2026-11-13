import { asyncHandler } from '../../utils/asyncHandler.js';
import { ApiResponse } from '../../utils/apiResponse.js';
import { HTTP_STATUS } from '../../constants/httpStatusCodes.js';
import * as reviewsService from './reviews.service.js';

export const createReview = asyncHandler(async (req, res) => {
  const { placeId, rating, comment } = req.body;
  const review = await reviewsService.addReview(req.user._id, placeId, Number(rating), comment);
  return ApiResponse.success(res, review, 'Review added successfully', HTTP_STATUS.CREATED);
});

export const listReviews = asyncHandler(async (req, res) => {
  const reviews = await reviewsService.getPlaceReviews(req.params.placeId);
  return ApiResponse.success(res, reviews, 'Reviews retrieved successfully');
});
