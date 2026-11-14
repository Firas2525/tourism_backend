import QRCode from 'qrcode';
import { query } from '../../config/db.js';
import { ApiError } from '../../utils/apiError.js';
import { HTTP_STATUS } from '../../constants/httpStatusCodes.js';

export const getUserTickets = async (userId) => {
  const { rows: tickets } = await query(
    `SELECT 
      t.id, 
      t.booking_id AS "bookingId", 
      t.user_id AS "userId", 
      t.place_id AS "placeId", 
      t.ticket_number AS "ticketNumber", 
      t.issue_date AS "issueDate", 
      t.visit_date AS "visitDate", 
      t.number_of_persons AS "numberOfPersons", 
      t.status, 
      t.used_at AS "usedAt", 
      t.qr_code_data AS "qrCodeData",
      row_to_json(p.*) AS "placeId"
     FROM tickets t
     JOIN (
       SELECT id, name, description, category, rating, price_range AS "priceRange", ticket_price AS "ticketPrice", latitude, longitude, opening_hours AS "openingHours", images FROM places
     ) p ON t.place_id = p.id
     WHERE t.user_id = $1
     ORDER BY t.created_at DESC`,
    [userId]
  );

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

  const { rows } = await query(
    `SELECT 
      t.id, t.ticket_number AS "ticketNumber", t.status, t.used_at AS "usedAt", t.visit_date AS "visitDate", t.number_of_persons AS "numberOfPersons",
      json_build_object('name', p.name, 'category', p.category) AS "placeId",
      json_build_object('name', u.name, 'email', u.email, 'phone', u.phone) AS "userId"
     FROM tickets t
     JOIN places p ON t.place_id = p.id
     JOIN users u ON t.user_id = u.id
     WHERE t.ticket_number = $1`,
    [ticketNumber]
  );

  const ticket = rows[0];

  if (!ticket) {
    throw new ApiError('Ticket does not exist in registry', HTTP_STATUS.NOT_FOUND);
  }

  if (ticket.status === 'used') {
    return {
      isValid: false,
      message: `تذكرة مستخدمة مسبقاً! تم مسحها بتاريخ: ${ticket.usedAt ? new Date(ticket.usedAt).toLocaleString() : 'سابقاً'}`,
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

  // Update ticket as used
  const { rows: updatedRows } = await query(
    `UPDATE tickets 
     SET status = 'used', used_at = NOW(), validated_by = $1 
     WHERE id = $2 
     RETURNING id, ticket_number AS "ticketNumber", status, used_at AS "usedAt"`,
    [adminId, ticket.id]
  );

  return {
    isValid: true,
    message: 'تم التحقق من التذكرة بنجاح! مسموح بالدخول.',
    ticket: { ...ticket, ...updatedRows[0] },
  };
};
