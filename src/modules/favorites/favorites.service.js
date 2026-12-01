import { query } from '../../config/db.js';
import { formatPlaceRow } from '../../utils/localization.js';

export const toggleFavorite = async (userId, placeId) => {
  const numericPlaceId = parseInt(placeId);
  const { rows: existing } = await query(
    'SELECT id FROM favorites WHERE user_id = $1 AND place_id = $2',
    [userId, numericPlaceId]
  );

  if (existing.length > 0) {
    await query('DELETE FROM favorites WHERE id = $1', [existing[0].id]);
    return { isFavorite: false, message: 'Removed from favorites' };
  } else {
    await query(
      'INSERT INTO favorites (user_id, place_id) VALUES ($1, $2)',
      [userId, numericPlaceId]
    );
    return { isFavorite: true, message: 'Added to favorites' };
  }
};

export const getUserFavorites = async (userId, lang = 'en') => {
  const { rows } = await query(
    `SELECT 
      p.id, p.name, p.name_en AS "nameEn", p.name_ar AS "nameAr",
      p.description, p.description_en AS "descriptionEn", p.description_ar AS "descriptionAr",
      p.category, p.city_en AS "cityEn", p.city_ar AS "cityAr",
      p.address_en AS "addressEn", p.address_ar AS "addressAr",
      p.rating, p.price_range AS "priceRange", p.ticket_price AS "ticketPrice", 
      p.latitude, p.longitude, p.opening_hours AS "openingHours",
      p.opening_hours_en AS "openingHoursEn", p.opening_hours_ar AS "openingHoursAr",
      p.images, p.featured
     FROM favorites f
     JOIN places p ON f.place_id = p.id
     WHERE f.user_id = $1
     ORDER BY f.created_at DESC`,
    [userId]
  );
  return rows.map((row) => formatPlaceRow(row, lang));
};
