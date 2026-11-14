import { asyncHandler } from '../../utils/asyncHandler.js';
import { ApiResponse } from '../../utils/apiResponse.js';
import { HTTP_STATUS } from '../../constants/httpStatusCodes.js';
import * as bookingsService from './bookings.service.js';

export const createBooking = asyncHandler(async (req, res) => {
  const { placeId, visitDate, numberOfPersons, paymentMethod } = req.body;
  const userId = req.user.id || req.user._id;

  const result = await bookingsService.createBookingAndPay({
    userId,
    placeId,
    visitDate,
    numberOfPersons: Number(numberOfPersons) || 1,
    paymentMethod,
  });

  return ApiResponse.success(res, result, 'Booking & Ticket created successfully', HTTP_STATUS.CREATED);
});

export const getMyBookings = asyncHandler(async (req, res) => {
  const userId = req.user.id || req.user._id;
  const bookings = await bookingsService.getUserBookings(userId);
  return ApiResponse.success(res, bookings, 'User bookings retrieved successfully');
});

export const listAllBookings = asyncHandler(async (req, res) => {
  const bookings = await bookingsService.getAllBookings();
  return ApiResponse.success(res, bookings, 'All bookings retrieved successfully');
});
