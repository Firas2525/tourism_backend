import jwt from 'jsonwebtoken';
import { ENV } from '../config/env.js';
import { ApiError } from '../utils/apiError.js';
import { HTTP_STATUS } from '../constants/httpStatusCodes.js';
import { query } from '../config/db.js';

export const protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return next(new ApiError('You are not logged in. Please log in to get access.', HTTP_STATUS.UNAUTHORIZED));
  }

  try {
    const decoded = jwt.verify(token, ENV.JWT_SECRET);
    const { rows } = await query('SELECT id, name, email, role, phone, latitude, longitude FROM users WHERE id = $1', [decoded.id]);
    const currentUser = rows[0];

    if (!currentUser) {
      return next(new ApiError('The user belonging to this token no longer exists.', HTTP_STATUS.UNAUTHORIZED));
    }

    req.user = currentUser;
    next();
  } catch (error) {
    return next(new ApiError('Invalid or expired authentication token', HTTP_STATUS.UNAUTHORIZED));
  }
};

export const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new ApiError('You do not have permission to perform this action', HTTP_STATUS.FORBIDDEN));
    }
    next();
  };
};
