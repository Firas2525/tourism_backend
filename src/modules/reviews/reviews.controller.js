import { asyncHandler } from '../../utils/asyncHandler.js';
import { ApiResponse } from '../../utils/apiResponse.js';
import { HTTP_STATUS } from '../../constants/httpStatusCodes.js';
import { extractLangFromReq } from '../../utils/localization.js';
import * as reviewsService from './reviews.service.js';

export const createReview = asyncHandler(async (req, res) => {
  const userId = req.user.id || req.user._id;
  const lang = extractLangFromReq(req);
  const review = await reviewsService.addReview(userId, req.body, lang);
  return ApiResponse.success(res, review, 'Review added successfully', HTTP_STATUS.CREATED);
});

export const listReviews = asyncHandler(async (req, res) => {
  const lang = extractLangFromReq(req);
  const reviews = await reviewsService.getPlaceReviews(req.params.placeId, lang);
  return ApiResponse.success(res, reviews, 'Reviews retrieved successfully');
});
