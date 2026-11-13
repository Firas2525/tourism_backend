import QRCode from 'qrcode';
import { Ticket } from './tickets.model.js';
import { ApiError } from '../../utils/apiError.js';
import { HTTP_STATUS } from '../../constants/httpStatusCodes.js';

export const getUserTickets = async (userId) => {
  const tickets = await Ticket.find({ userId })
    .populate('placeId')
    .sort({ createdAt: -1 })
    .lean();

  // Attach fresh QR image base64 for each ticket
  const enriched = await Promise.all(
    tickets.map(async (t) => {
      const qrImageBase64 = await QRCode.toDataURL(t.qrCodeData, {
        errorCorrectionLevel: 'H',
        width: 280,
      });
      return {
        ...t,
        qrImageBase64,
      };
    })
  );

  return enriched;
};

export const validateTicketByQR = async (qrDataString, adminId) => {
  let parsedPayload;
  try {
    parsedPayload = typeof qrDataString === 'string' ? JSON.parse(qrDataString) : qrDataString;
  } catch (err) {
    throw new ApiError('Invalid QR Code structure or corrupted data', HTTP_STATUS.BAD_REQUEST);
  }

  const { ticketNumber } = parsedPayload;
  if (!ticketNumber) {
    throw new ApiError('QR Code missing ticket token', HTTP_STATUS.BAD_REQUEST);
  }

  const ticket = await Ticket.findOne({ ticketNumber })
    .populate('placeId')
    .populate('userId', 'name email phone');

  if (!ticket) {
    throw new ApiError('Ticket does not exist in registry', HTTP_STATUS.NOT_FOUND);
  }

  if (ticket.status === 'used') {
    return {
      isValid: false,
      message: `تذكرة مستخدمة مسبقاً! تم مسحها بتاريخ: ${ticket.usedAt?.toLocaleString() || 'سابقاً'}`,
      ticket,
    };
  }

  if (ticket.status === 'expired') {
    return {
      isValid: false,
      message: 'هذه التذكرة منتهية الصلاحية!',
      ticket,
    };
  }

  // Mark ticket as used
  ticket.status = 'used';
  ticket.usedAt = new Date();
  ticket.validatedBy = adminId;
  await ticket.save();

  return {
    isValid: true,
    message: 'تم التحقق من التذكرة بنجاح! مسموح بالدخول.',
    ticket,
  };
};

