import { query } from '../../config/db.js';
import { ApiError } from '../../utils/apiError.js';
import { HTTP_STATUS } from '../../constants/httpStatusCodes.js';

// Haversine distance in KM
export const calculateDistanceKm = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((R * c).toFixed(2));
};

const BASE_PLACE_SELECT = `
  SELECT 
    id, 
    name, 
    description, 
    category, 
    rating, 
    price_range AS "priceRange", 
    ticket_price AS "ticketPrice", 
    latitude, 
    longitude, 
    opening_hours AS "openingHours", 
    images, 
    featured, 
    created_at AS "createdAt"
  FROM places
`;

export const getAllPlaces = async (filters = {}) => {
  let sql = `${BASE_PLACE_SELECT} WHERE 1=1`;
  const params = [];

  if (filters.category) {
    params.push(filters.category);
    sql += ` AND category = $${params.length}`;
  }

  if (filters.search) {
    params.push(`%${filters.search}%`);
    sql += ` AND (name ILIKE $${params.length} OR description ILIKE $${params.length})`;
  }

  sql += ' ORDER BY rating DESC';
  const { rows } = await query(sql, params);
  return rows;
};

export const getNearbyPlaces = async (userLat, userLon, maxDistanceKm = 50) => {
  const { rows: allPlaces } = await query(`${BASE_PLACE_SELECT}`);

  const placesWithDistance = allPlaces.map((place) => {
    const distanceKm = calculateDistanceKm(userLat, userLon, place.latitude, place.longitude);
    return {
      ...place,
      distanceKm,
    };
  });

  return placesWithDistance
    .filter((p) => p.distanceKm <= maxDistanceKm)
    .sort((a, b) => a.distanceKm - b.distanceKm);
};

export const getPlaceById = async (id) => {
  const { rows } = await query(`${BASE_PLACE_SELECT} WHERE id = $1`, [id]);
  if (rows.length === 0) {
    throw new ApiError('Place not found', HTTP_STATUS.NOT_FOUND);
  }
  return rows[0];
};

export const createPlace = async ({
  name,
  description,
  category = 'Historical',
  rating = 4.5,
  priceRange = '$$',
  ticketPrice = 50,
  latitude,
  longitude,
  openingHours = '09:00 AM - 08:00 PM',
  images = [],
  featured = false,
}) => {
  const { rows } = await query(
    `INSERT INTO places 
      (name, description, category, rating, price_range, ticket_price, latitude, longitude, opening_hours, images, featured)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
     RETURNING 
      id, name, description, category, rating, 
      price_range AS "priceRange", ticket_price AS "ticketPrice", 
      latitude, longitude, opening_hours AS "openingHours", 
      images, featured, created_at AS "createdAt"`,
    [
      name,
      description,
      category,
      rating,
      priceRange,
      ticketPrice,
      latitude,
      longitude,
      openingHours,
      images,
      featured,
    ]
  );
  return rows[0];
};

export const updatePlace = async (id, data) => {
  const place = await getPlaceById(id);
  const updated = { ...place, ...data };

  const { rows } = await query(
    `UPDATE places 
     SET name = $1, description = $2, category = $3, rating = $4, price_range = $5, ticket_price = $6, latitude = $7, longitude = $8, opening_hours = $9
     WHERE id = $10
     RETURNING 
      id, name, description, category, rating, 
      price_range AS "priceRange", ticket_price AS "ticketPrice", 
      latitude, longitude, opening_hours AS "openingHours", 
      images, featured, created_at AS "createdAt"`,
    [
      updated.name,
      updated.description,
      updated.category,
      updated.rating,
      updated.priceRange,
      updated.ticketPrice,
      updated.latitude,
      updated.longitude,
      updated.openingHours,
      id,
    ]
  );
  return rows[0];
};

export const deletePlace = async (id) => {
  const { rowCount } = await query('DELETE FROM places WHERE id = $1', [id]);
  if (rowCount === 0) {
    throw new ApiError('Place not found', HTTP_STATUS.NOT_FOUND);
  }
  return true;
};
