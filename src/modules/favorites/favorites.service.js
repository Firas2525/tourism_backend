import { query } from '../../config/db.js';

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

export const getUserFavorites = async (userId) => {
  const { rows } = await query(
    `SELECT 
      p.id, p.name, p.description, p.category, p.rating, 
      p.price_range AS "priceRange", p.ticket_price AS "ticketPrice", 
      p.latitude, p.longitude, p.opening_hours AS "openingHours", 
      p.images, p.featured
     FROM favorites f
     JOIN places p ON f.place_id = p.id
     WHERE f.user_id = $1
     ORDER BY f.created_at DESC`,
    [userId]
  );
  return rows;
};
