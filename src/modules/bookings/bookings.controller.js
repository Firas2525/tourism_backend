import { asyncHandler } from '../../utils/asyncHandler.js';
import { ApiResponse } from '../../utils/apiResponse.js';
import { HTTP_STATUS } from '../../constants/httpStatusCodes.js';
import * as bookingsService from './bookings.service.js';

export const createBooking = asyncHandler(async (req, res) => {
  const { placeId, visitDate, numberOfPersons, paymentMethod } = req.body;
  const result = await bookingsService.createBookingAndPay({
    userId: req.user._id,
    placeId,
    visitDate,
    numberOfPersons: Number(numberOfPersons) || 1,
    paymentMethod,
  });

  return ApiResponse.success(res, result, 'Booking & Ticket created successfully', HTTP_STATUS.CREATED);
});

export const getMyBookings = asyncHandler(async (req, res) => {
  const bookings = await bookingsService.getUserBookings(req.user._id);
  return ApiResponse.success(res, bookings, 'User bookings retrieved successfully');
});

export const listAllBookings = asyncHandler(async (req, res) => {
  const bookings = await bookingsService.getAllBookings();
  return ApiResponse.success(res, bookings, 'All bookings retrieved successfully');
});
