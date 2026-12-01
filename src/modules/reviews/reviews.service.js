import { query } from '../../config/db.js';
import { extractBilingualField, normalizeLang } from '../../utils/localization.js';

export const addReview = async (userId, body, lang = 'en') => {
  const numericPlaceId = parseInt(body.placeId);
  const rating = Number(body.rating);
  const comment = extractBilingualField(body, 'comment');
  const resolvedLang = normalizeLang(lang);

  const { rows } = await query(
    `INSERT INTO reviews (user_id, place_id, rating, comment, comment_en, comment_ar)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id, user_id AS "userId", place_id AS "placeId", rating, comment, comment_en AS "commentEn", comment_ar AS "commentAr", created_at AS "createdAt"`,
    [userId, numericPlaceId, rating, comment.en || comment.ar, comment.en, comment.ar]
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

  const row = rows[0];
  return {
    ...row,
    comment: resolvedLang === 'ar' ? row.commentAr || row.comment : row.commentEn || row.comment,
  };
};

export const getPlaceReviews = async (placeId, lang = 'en') => {
  const numericPlaceId = parseInt(placeId);
  const resolvedLang = normalizeLang(lang);
  const { rows } = await query(
    `SELECT 
      r.id, r.rating, r.comment, r.comment_en AS "commentEn", r.comment_ar AS "commentAr", r.created_at AS "createdAt",
      json_build_object('name', u.name) AS "userId"
     FROM reviews r
     JOIN users u ON r.user_id = u.id
     WHERE r.place_id = $1
     ORDER BY r.created_at DESC`,
    [numericPlaceId]
  );
  return rows.map((row) => ({
    ...row,
    comment: resolvedLang === 'ar' ? row.commentAr || row.comment : row.commentEn || row.comment,
  }));
};
