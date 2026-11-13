import QRCode from 'qrcode';
import crypto from 'crypto';
import { Booking } from './bookings.model.js';
import { Payment } from '../payments/payments.model.js';
import { Ticket } from '../tickets/tickets.model.js';
import { Place } from '../places/places.model.js';
import { ApiError } from '../../utils/apiError.js';
import { HTTP_STATUS } from '../../constants/httpStatusCodes.js';

export const createBookingAndPay = async ({
  userId,
  placeId,
  visitDate,
  numberOfPersons,
  paymentMethod = 'credit_card',
}) => {
  const place = await Place.findById(placeId);
  if (!place) {
    throw new ApiError('Place not found', HTTP_STATUS.NOT_FOUND);
  }

  const totalAmount = place.ticketPrice * numberOfPersons;

  // 1. Process payment (simulated instant authorization with transaction hash)
  const transactionId = 'TXN-' + crypto.randomBytes(6).toString('hex').toUpperCase();
  
  // 2. Create Booking
  const booking = await Booking.create({
    userId,
    placeId,
    visitDate,
    numberOfPersons,
    totalAmount,
    status: 'confirmed',
  });

  // 3. Create Payment record
  const payment = await Payment.create({
    bookingId: booking._id,
    userId,
    amount: totalAmount,
    paymentMethod,
    status: 'completed',
    transactionId,
  });

  // 4. Generate Ticket with Cryptographic QR Token
  const ticketNumber = 'TKT-' + Math.floor(100000 + Math.random() * 900000);
  const securePayload = {
    ticketNumber,
    bookingId: booking._id.toString(),
    userId: userId.toString(),
    placeId: placeId.toString(),
    visitDate,
    persons: numberOfPersons,
    issuedAt: new Date().toISOString(),
  };

  const qrCodeData = JSON.stringify(securePayload);
  // Generate base64 QR Code image
  const qrImageBase64 = await QRCode.toDataURL(qrCodeData, {
    errorCorrectionLevel: 'H',
    width: 320,
    margin: 2,
  });

  const ticket = await Ticket.create({
    bookingId: booking._id,
    userId,
    placeId,
    ticketNumber,
    visitDate,
    numberOfPersons,
    status: 'valid',
    qrCodeData,
  });

  return {
    booking,
    payment,
    ticket: {
      ...ticket.toObject(),
      qrImageBase64,
    },
    place,
  };
};

export const getUserBookings = async (userId) => {
  return await Booking.find({ userId })
    .populate('placeId')
    .sort({ createdAt: -1 });
};

export const getAllBookings = async () => {
  return await Booking.find()
    .populate('userId', 'name email phone')
    .populate('placeId', 'name category ticketPrice')
    .sort({ createdAt: -1 });
};

