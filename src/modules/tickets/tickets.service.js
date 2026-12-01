import QRCode from 'qrcode';
import { query } from '../../config/db.js';
import { ApiError } from '../../utils/apiError.js';
import { HTTP_STATUS } from '../../constants/httpStatusCodes.js';
import { formatPlaceRow, normalizeLang } from '../../utils/localization.js';

export const getUserTickets = async (userId, lang = 'en') => {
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
      row_to_json(p.*) AS "placeObj"
     FROM tickets t
     JOIN (
       SELECT 
        id, name, name_en AS "nameEn", name_ar AS "nameAr",
        description, description_en AS "descriptionEn", description_ar AS "descriptionAr",
        category, city_en AS "cityEn", city_ar AS "cityAr",
        address_en AS "addressEn", address_ar AS "addressAr",
        rating, price_range AS "priceRange", ticket_price AS "ticketPrice",
        latitude, longitude, opening_hours AS "openingHours",
        opening_hours_en AS "openingHoursEn", opening_hours_ar AS "openingHoursAr",
        images
       FROM places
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
      const formattedPlace = formatPlaceRow(t.placeObj, lang);
      const { placeObj, ...rest } = t;
      return {
        ...rest,
        placeId: formattedPlace,
        qrImageBase64,
      };
    })
  );

  return enriched;
};

export const validateTicketByQR = async (qrDataString, adminId, lang = 'en') => {
  const resolvedLang = normalizeLang(lang);
  let parsedPayload;
  try {
    parsedPayload = typeof qrDataString === 'string' ? JSON.parse(qrDataString) : qrDataString;
  } catch (err) {
    throw new ApiError(
      resolvedLang === 'ar'
        ? 'بنية رمز QR غير صالحة أو البيانات تالفة'
        : 'Invalid QR Code structure or corrupted data',
      HTTP_STATUS.BAD_REQUEST
    );
  }

  const { ticketNumber } = parsedPayload;
  if (!ticketNumber) {
    throw new ApiError(
      resolvedLang === 'ar' ? 'رمز QR لا يحتوي على رقم تذكرة' : 'QR Code missing ticket token',
      HTTP_STATUS.BAD_REQUEST
    );
  }

  const { rows } = await query(
    `SELECT 
      t.id, t.ticket_number AS "ticketNumber", t.status, t.used_at AS "usedAt", t.visit_date AS "visitDate", t.number_of_persons AS "numberOfPersons",
      json_build_object('name', p.name, 'nameEn', p.name_en, 'nameAr', p.name_ar, 'category', p.category, 'cityEn', p.city_en, 'cityAr', p.city_ar) AS "placeId",
      json_build_object('name', u.name, 'email', u.email, 'phone', u.phone) AS "userId"
     FROM tickets t
     JOIN places p ON t.place_id = p.id
     JOIN users u ON t.user_id = u.id
     WHERE t.ticket_number = $1`,
    [ticketNumber]
  );

  const ticket = rows[0];

  if (!ticket) {
    throw new ApiError(
      resolvedLang === 'ar' ? 'التذكرة غير موجودة في السجل' : 'Ticket does not exist in registry',
      HTTP_STATUS.NOT_FOUND
    );
  }

  if (ticket.status === 'used') {
    const usedDateStr = ticket.usedAt ? new Date(ticket.usedAt).toLocaleString() : '';
    const msgEn = `Ticket already used! Scanned at: ${usedDateStr || 'earlier'}`;
    const msgAr = `تذكرة مستخدمة مسبقاً! تم مسحها بتاريخ: ${usedDateStr || 'سابقاً'}`;
    return {
      isValid: false,
      message: resolvedLang === 'ar' ? msgAr : msgEn,
      messageEn: msgEn,
      messageAr: msgAr,
      ticket,
    };
  }

  if (ticket.status === 'expired') {
    const msgEn = 'This ticket has expired!';
    const msgAr = 'هذه التذكرة منتهية الصلاحية!';
    return {
      isValid: false,
      message: resolvedLang === 'ar' ? msgAr : msgEn,
      messageEn: msgEn,
      messageAr: msgAr,
      ticket,
    };
  }

  const { rows: updatedRows } = await query(
    `UPDATE tickets 
     SET status = 'used', used_at = NOW(), validated_by = $1 
     WHERE id = $2 
     RETURNING id, ticket_number AS "ticketNumber", status, used_at AS "usedAt"`,
    [adminId, ticket.id]
  );

  const msgEn = 'Ticket verified successfully! Entry granted.';
  const msgAr = 'تم التحقق من التذكرة بنجاح! مسموح بالدخول.';
  return {
    isValid: true,
    message: resolvedLang === 'ar' ? msgAr : msgEn,
    messageEn: msgEn,
    messageAr: msgAr,
    ticket: { ...ticket, ...updatedRows[0] },
  };
};
