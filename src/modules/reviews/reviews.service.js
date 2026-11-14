import { query } from '../../config/db.js';

export const addReview = async (userId, placeId, rating, comment) => {
  const numericPlaceId = parseInt(placeId);
  const { rows } = await query(
    `INSERT INTO reviews (user_id, place_id, rating, comment)
     VALUES ($1, $2, $3, $4)
     RETURNING id, user_id AS "userId", place_id AS "placeId", rating, comment, created_at AS "createdAt"`,
    [userId, numericPlaceId, rating, comment]
  );

  // Recalculate average rating for the place
  const { rows: avgRows } = await query(
    'SELECT AVG(rating)::numeric(10,1) as avg_rating FROM reviews WHERE place_id = $1',
    [numericPlaceId]
  );

  if (avgRows[0].avg_rating) {
    await query('UPDATE places SET rating = $1 WHERE id = $2', [
      parseFloat(avgRows[0].avg_rating),
      numericPlaceId,
    ]);
  }

  return rows[0];
};

export const getPlaceReviews = async (placeId) => {
  const numericPlaceId = parseInt(placeId);
  const { rows } = await query(
    `SELECT 
      r.id, r.rating, r.comment, r.created_at AS "createdAt",
      json_build_object('name', u.name) AS "userId"
     FROM reviews r
     JOIN users u ON r.user_id = u.id
     WHERE r.place_id = $1
     ORDER BY r.created_at DESC`,
    [numericPlaceId]
  );
  return rows;
};
