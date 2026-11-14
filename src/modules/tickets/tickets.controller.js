import { asyncHandler } from '../../utils/asyncHandler.js';
import { ApiResponse } from '../../utils/apiResponse.js';
import * as ticketsService from './tickets.service.js';

export const getMyTickets = asyncHandler(async (req, res) => {
  const userId = req.user.id || req.user._id;
  const tickets = await ticketsService.getUserTickets(userId);
  return ApiResponse.success(res, tickets, 'User tickets retrieved successfully');
});

export const validateTicket = asyncHandler(async (req, res) => {
  const { qrCodeData } = req.body;
  const adminId = req.user.id || req.user._id;
  const result = await ticketsService.validateTicketByQR(qrCodeData, adminId);
  return ApiResponse.success(res, result, result.message);
});
