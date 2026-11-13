import { asyncHandler } from '../../utils/asyncHandler.js';
import { ApiResponse } from '../../utils/apiResponse.js';
import * as ticketsService from './tickets.service.js';

export const getMyTickets = asyncHandler(async (req, res) => {
  const tickets = await ticketsService.getUserTickets(req.user._id);
  return ApiResponse.success(res, tickets, 'User tickets retrieved successfully');
});

export const validateTicket = asyncHandler(async (req, res) => {
  const { qrCodeData } = req.body;
  const result = await ticketsService.validateTicketByQR(qrCodeData, req.user._id);
  return ApiResponse.success(res, result, result.message);
});

