import QRCode from 'qrcode';
import { query } from '../../config/db.js';
import { getPlaceById } from '../places/places.service.js';
import { formatPlaceRow } from '../../utils/localization.js';

export const createBookingAndPay = async ({
  userId,
  placeId,
  visitDate,
  numberOfPersons = 1,
  paymentMethod = 'pay_at_gate',
  lang = 'en',
}) => {
  const numericPlaceId = parseInt(placeId);
  const place = await getPlaceById(numericPlaceId, lang);

  // If no verified ticket price is set, store 0 with honest payment status (not integrated)
  const unitPrice = place.ticketPrice !== null ? Number(place.ticketPrice) : 0;
  const totalAmount = unitPrice * numberOfPersons;

  // 1. Create Booking
  const { rows: bookingRows } = await query(
    `INSERT INTO bookings (user_id, place_id, visit_date, number_of_persons, total_amount, status)
     VALUES ($1, $2, $3, $4, $5, 'confirmed')
     RETURNING id, user_id AS "userId", place_id AS "placeId", booking_date AS "bookingDate", visit_date AS "visitDate", number_of_persons AS "numberOfPersons", total_amount AS "totalAmount", status`,
    [userId, numericPlaceId, visitDate, numberOfPersons, totalAmount]
  );
  const booking = bookingRows[0];

  // 2. Payment record (honest status: no online payment gateway integrated yet)
  const { rows: paymentRows } = await query(
    `INSERT INTO payments (booking_id, user_id, amount, payment_method, status, transaction_id)
     VALUES ($1, $2, $3, $4, 'pending', 'NOT_INTEGRATED')
     RETURNING id, booking_id AS "bookingId", user_id AS "userId", amount, payment_date AS "paymentDate", payment_method AS "paymentMethod", status, transaction_id AS "transactionId"`,
    [booking.id, userId, totalAmount, paymentMethod]
  );
  const payment = paymentRows[0];

  // 3. Generate Real Ticket with QR Token
  const ticketNumber = 'TKT-' + Math.floor(100000 + Math.random() * 900000);
  const securePayload = {
    ticketNumber,
    bookingId: booking.id,
    userId,
    placeId: numericPlaceId,
    visitDate,
    persons: numberOfPersons,
    issuedAt: new Date().toISOString(),
  };

  const qrCodeData = JSON.stringify(securePayload);
  const qrImageBase64 = await QRCode.toDataURL(qrCodeData, {
    errorCorrectionLevel: 'H',
    width: 320,
    margin: 2,
  });

  const { rows: ticketRows } = await query(
    `INSERT INTO tickets (booking_id, user_id, place_id, ticket_number, visit_date, number_of_persons, status, qr_code_data)
     VALUES ($1, $2, $3, $4, $5, $6, 'valid', $7)
     RETURNING id, booking_id AS "bookingId", user_id AS "userId", place_id AS "placeId", ticket_number AS "ticketNumber", visit_date AS "visitDate", number_of_persons AS "numberOfPersons", status, qr_code_data AS "qrCodeData"`,
    [booking.id, userId, numericPlaceId, ticketNumber, visitDate, numberOfPersons, qrCodeData]
  );
  const ticket = ticketRows[0];

  return {
    booking,
    payment,
    ticket: {
      ...ticket,
      qrImageBase64,
    },
    place,
  };
};

export const getUserBookings = async (userId, lang = 'en') => {
  const { rows } = await query(
    `SELECT 
      b.id, b.user_id AS "userId", b.place_id AS "placeIdNum",
      b.booking_date AS "bookingDate", b.visit_date AS "visitDate", 
      b.number_of_persons AS "numberOfPersons", b.total_amount AS "totalAmount", 
      b.status,
      row_to_json(p.*) AS "placeObj"
     FROM bookings b
     JOIN (
       SELECT id, name, name_en AS "nameEn", name_ar AS "nameAr", category, city_en AS "cityEn", city_ar AS "cityAr", ticket_price AS "ticketPrice" FROM places
     ) p ON b.place_id = p.id
     WHERE b.user_id = $1
     ORDER BY b.booking_date DESC`,
    [userId]
  );
  return rows.map(({ placeObj, placeIdNum, ...rest }) => ({
    ...rest,
    placeId: formatPlaceRow(placeObj, lang),
  }));
};

export const getAllBookings = async (lang = 'en') => {
  const { rows } = await query(
    `SELECT 
      b.id, b.booking_date AS "bookingDate", b.visit_date AS "visitDate", 
      b.number_of_persons AS "numberOfPersons", b.total_amount AS "totalAmount", 
      b.status,
      json_build_object('name', u.name, 'email', u.email, 'phone', u.phone) AS "userId",
      json_build_object('id', p.id, 'name', p.name, 'nameEn', p.name_en, 'nameAr', p.name_ar, 'category', p.category, 'cityEn', p.city_en, 'cityAr', p.city_ar, 'ticketPrice', p.ticket_price) AS "placeObj"
     FROM bookings b
     JOIN users u ON b.user_id = u.id
     JOIN places p ON b.place_id = p.id
     ORDER BY b.booking_date DESC`
  );
  return rows.map(({ placeObj, ...rest }) => ({
    ...rest,
    placeId: formatPlaceRow(placeObj, lang),
  }));
};
