import { query, DEFAULT_SYRIA_LAT, DEFAULT_SYRIA_LON } from '../../config/db.js';
import { ApiError } from '../../utils/apiError.js';
import { HTTP_STATUS } from '../../constants/httpStatusCodes.js';
import {
  extractBilingualField,
  formatPlaceRow,
  normalizeCategory,
} from '../../utils/localization.js';

// Haversine distance in KM
export const calculateDistanceKm = (lat1, lon1, lat2, lon2) => {
  const R = 6371;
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

export const BASE_PLACE_SELECT = `
  SELECT 
    id, 
    name,
    name_en AS "nameEn",
    name_ar AS "nameAr",
    description,
    description_en AS "descriptionEn",
    description_ar AS "descriptionAr",
    category,
    city_en AS "cityEn",
    city_ar AS "cityAr",
    address_en AS "addressEn",
    address_ar AS "addressAr",
    rating, 
    price_range AS "priceRange", 
    ticket_price AS "ticketPrice", 
    latitude, 
    longitude, 
    opening_hours AS "openingHours",
    opening_hours_en AS "openingHoursEn",
    opening_hours_ar AS "openingHoursAr",
    images, 
    featured, 
    created_at AS "createdAt"
  FROM places
`;

export const getAllPlaces = async (filters = {}, lang = 'en') => {
  let sql = `${BASE_PLACE_SELECT} WHERE 1=1`;
  const params = [];

  if (filters.category && filters.category !== 'all' && filters.category !== 'الكل') {
    const normalizedCat = normalizeCategory(filters.category);
    params.push(normalizedCat);
    sql += ` AND category = $${params.length}`;
  }

  if (filters.city) {
    params.push(`%${filters.city}%`);
    sql += ` AND (city_en ILIKE $${params.length} OR city_ar ILIKE $${params.length})`;
  }

  if (filters.search) {
    params.push(`%${filters.search}%`);
    sql += ` AND (
      name ILIKE $${params.length}
      OR name_en ILIKE $${params.length}
      OR name_ar ILIKE $${params.length}
      OR description ILIKE $${params.length}
      OR description_en ILIKE $${params.length}
      OR description_ar ILIKE $${params.length}
      OR city_en ILIKE $${params.length}
      OR city_ar ILIKE $${params.length}
      OR address_en ILIKE $${params.length}
      OR address_ar ILIKE $${params.length}
    )`;
  }

  sql += ' ORDER BY featured DESC, rating DESC';
  const { rows } = await query(sql, params);
  return rows.map((row) => formatPlaceRow(row, lang));
};

export const getNearbyPlaces = async (
  userLat = DEFAULT_SYRIA_LAT,
  userLon = DEFAULT_SYRIA_LON,
  maxDistanceKm = 500,
  lang = 'en'
) => {
  const { rows: allPlaces } = await query(`${BASE_PLACE_SELECT}`);

  const placesWithDistance = allPlaces.map((place) => {
    const distanceKm = calculateDistanceKm(userLat, userLon, place.latitude, place.longitude);
    return formatPlaceRow({ ...place, distanceKm }, lang);
  });

  return placesWithDistance
    .filter((p) => p.distanceKm <= maxDistanceKm)
    .sort((a, b) => a.distanceKm - b.distanceKm);
};

export const getPlaceById = async (id, lang = 'en') => {
  const { rows } = await query(`${BASE_PLACE_SELECT} WHERE id = $1`, [id]);
  if (rows.length === 0) {
    throw new ApiError('Place not found', HTTP_STATUS.NOT_FOUND);
  }
  return formatPlaceRow(rows[0], lang);
};

export const createPlace = async (body, lang = 'en') => {
  const name = extractBilingualField(body, 'name');
  const description = extractBilingualField(body, 'description');
  const city = extractBilingualField(body, 'city', 'Damascus', 'دمشق');
  const address = extractBilingualField(
    body,
    'address',
    `${city.en}, Syria`,
    `${city.ar}، سوريا`
  );
  const openingHours = extractBilingualField(
    body,
    'openingHours',
    '09:00 AM - 08:00 PM',
    '09:00 صباحاً - 08:00 مساءً'
  );

  if (!name.en && !name.ar) {
    throw new ApiError(
      'Place name is required (provide nameEn and/or nameAr)',
      HTTP_STATUS.BAD_REQUEST
    );
  }
  if (!description.en && !description.ar) {
    throw new ApiError(
      'Place description is required (provide descriptionEn and/or descriptionAr)',
      HTTP_STATUS.BAD_REQUEST
    );
  }

  const category = normalizeCategory(body.category);
  const rating = parseFloat(body.rating) || 4.5;
  const priceRange = body.priceRange || body.price_range || '$$';
  const ticketPrice = Number(body.ticketPrice ?? body.ticket_price ?? 0);
  const latitude = Number(body.latitude ?? DEFAULT_SYRIA_LAT);
  const longitude = Number(body.longitude ?? DEFAULT_SYRIA_LON);
  const images = Array.isArray(body.images)
    ? body.images
    : typeof body.image === 'string' && body.image.trim()
      ? [body.image.trim()]
      : [];
  const featured = Boolean(body.featured ?? false);

  const { rows } = await query(
    `INSERT INTO places (
      name, name_en, name_ar,
      description, description_en, description_ar,
      category, city_en, city_ar, address_en, address_ar,
      rating, price_range, ticket_price, latitude, longitude,
      opening_hours, opening_hours_en, opening_hours_ar,
      images, featured
    )
    VALUES (
      $1, $1, $2,
      $3, $3, $4,
      $5, $6, $7, $8, $9,
      $10, $11, $12, $13, $14,
      $15, $15, $16,
      $17, $18
    )
    RETURNING 
      id, name, name_en AS "nameEn", name_ar AS "nameAr",
      description, description_en AS "descriptionEn", description_ar AS "descriptionAr",
      category, city_en AS "cityEn", city_ar AS "cityAr",
      address_en AS "addressEn", address_ar AS "addressAr",
      rating, price_range AS "priceRange", ticket_price AS "ticketPrice",
      latitude, longitude, opening_hours AS "openingHours",
      opening_hours_en AS "openingHoursEn", opening_hours_ar AS "openingHoursAr",
      images, featured, created_at AS "createdAt"`,
    [
      name.en,
      name.ar,
      description.en,
      description.ar,
      category,
      city.en,
      city.ar,
      address.en,
      address.ar,
      rating,
      priceRange,
      ticketPrice,
      latitude,
      longitude,
      openingHours.en,
      openingHours.ar,
      images,
      featured,
    ]
  );

  return formatPlaceRow(rows[0], lang);
};

export const updatePlace = async (id, body, lang = 'en') => {
  const existing = await getPlaceById(id, lang);

  const hasNameUpdate =
    body.name !== undefined ||
    body.nameEn !== undefined ||
    body.nameAr !== undefined ||
    body.name_en !== undefined ||
    body.name_ar !== undefined;
  const name = hasNameUpdate
    ? extractBilingualField(body, 'name', existing.nameEn, existing.nameAr)
    : { en: existing.nameEn, ar: existing.nameAr };

  const hasDescUpdate =
    body.description !== undefined ||
    body.descriptionEn !== undefined ||
    body.descriptionAr !== undefined ||
    body.description_en !== undefined ||
    body.description_ar !== undefined;
  const description = hasDescUpdate
    ? extractBilingualField(body, 'description', existing.descriptionEn, existing.descriptionAr)
    : { en: existing.descriptionEn, ar: existing.descriptionAr };

  const hasCityUpdate =
    body.city !== undefined ||
    body.cityEn !== undefined ||
    body.cityAr !== undefined ||
    body.city_en !== undefined ||
    body.city_ar !== undefined;
  const city = hasCityUpdate
    ? extractBilingualField(body, 'city', existing.cityEn, existing.cityAr)
    : { en: existing.cityEn, ar: existing.cityAr };

  const hasAddressUpdate =
    body.address !== undefined ||
    body.addressEn !== undefined ||
    body.addressAr !== undefined ||
    body.address_en !== undefined ||
    body.address_ar !== undefined;
  const address = hasAddressUpdate
    ? extractBilingualField(body, 'address', existing.addressEn, existing.addressAr)
    : { en: existing.addressEn, ar: existing.addressAr };

  const hasHoursUpdate =
    body.openingHours !== undefined ||
    body.openingHoursEn !== undefined ||
    body.openingHoursAr !== undefined ||
    body.opening_hours !== undefined ||
    body.opening_hours_en !== undefined ||
    body.opening_hours_ar !== undefined;
  const openingHours = hasHoursUpdate
    ? extractBilingualField(body, 'openingHours', existing.openingHoursEn, existing.openingHoursAr)
    : { en: existing.openingHoursEn, ar: existing.openingHoursAr };

  const category = body.category ? normalizeCategory(body.category) : existing.category;
  const rating = body.rating !== undefined ? parseFloat(body.rating) : existing.rating;
  const priceRange = body.priceRange ?? body.price_range ?? existing.priceRange;
  const ticketPrice =
    body.ticketPrice !== undefined || body.ticket_price !== undefined
      ? Number(body.ticketPrice ?? body.ticket_price)
      : existing.ticketPrice;
  const latitude = body.latitude !== undefined ? Number(body.latitude) : existing.latitude;
  const longitude = body.longitude !== undefined ? Number(body.longitude) : existing.longitude;
  const images = Array.isArray(body.images) ? body.images : existing.images;
  const featured = body.featured !== undefined ? Boolean(body.featured) : existing.featured;

  const { rows } = await query(
    `UPDATE places 
     SET 
      name = $1, name_en = $1, name_ar = $2,
      description = $3, description_en = $3, description_ar = $4,
      category = $5, city_en = $6, city_ar = $7, address_en = $8, address_ar = $9,
      rating = $10, price_range = $11, ticket_price = $12,
      latitude = $13, longitude = $14,
      opening_hours = $15, opening_hours_en = $15, opening_hours_ar = $16,
      images = $17, featured = $18
     WHERE id = $19
     RETURNING 
      id, name, name_en AS "nameEn", name_ar AS "nameAr",
      description, description_en AS "descriptionEn", description_ar AS "descriptionAr",
      category, city_en AS "cityEn", city_ar AS "cityAr",
      address_en AS "addressEn", address_ar AS "addressAr",
      rating, price_range AS "priceRange", ticket_price AS "ticketPrice",
      latitude, longitude, opening_hours AS "openingHours",
      opening_hours_en AS "openingHoursEn", opening_hours_ar AS "openingHoursAr",
      images, featured, created_at AS "createdAt"`,
    [
      name.en,
      name.ar,
      description.en,
      description.ar,
      category,
      city.en,
      city.ar,
      address.en,
      address.ar,
      rating,
      priceRange,
      ticketPrice,
      latitude,
      longitude,
      openingHours.en,
      openingHours.ar,
      images,
      featured,
      id,
    ]
  );
  return formatPlaceRow(rows[0], lang);
};

export const deletePlace = async (id) => {
  const { rowCount } = await query('DELETE FROM places WHERE id = $1', [id]);
  if (rowCount === 0) {
    throw new ApiError('Place not found', HTTP_STATUS.NOT_FOUND);
  }
  return true;
};
