import { HTTP_STATUS } from '../constants/httpStatusCodes.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { ApiError } from '../utils/apiError.js';
import { ENV } from '../config/env.js';

export const notFoundHandler = (req, res, next) => {
  next(new ApiError(`Route not found: ${req.originalUrl}`, HTTP_STATUS.NOT_FOUND));
};

export const globalErrorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || HTTP_STATUS.INTERNAL_SERVER_ERROR;
  const message = err.message || 'Internal Server Error';

  if (ENV.NODE_ENV === 'development') {
    console.error(`💥 [Error] ${req.method} ${req.url}:`, err);
  }

  return ApiResponse.error(res, message, statusCode, err.errors || null);
};

