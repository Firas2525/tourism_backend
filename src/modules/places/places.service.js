import { Place } from './places.model.js';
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

export const getAllPlaces = async (filters = {}) => {
  const query = {};
  if (filters.category) query.category = filters.category;
  if (filters.search) {
    query.$or = [
      { name: { $regex: filters.search, $options: 'i' } },
      { description: { $regex: filters.search, $options: 'i' } },
    ];
  }
  return await Place.find(query).sort({ rating: -1 });
};

export const getNearbyPlaces = async (userLat, userLon, maxDistanceKm = 50) => {
  const allPlaces = await Place.find().lean();
  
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
  const place = await Place.findById(id);
  if (!place) {
    throw new ApiError('Place not found', HTTP_STATUS.NOT_FOUND);
  }
  return place;
};

export const createPlace = async (placeData) => {
  return await Place.create(placeData);
};

export const updatePlace = async (id, placeData) => {
  const place = await Place.findByIdAndUpdate(id, placeData, { new: true, runValidators: true });
  if (!place) {
    throw new ApiError('Place not found', HTTP_STATUS.NOT_FOUND);
  }
  return place;
};

export const deletePlace = async (id) => {
  const place = await Place.findByIdAndDelete(id);
  if (!place) {
    throw new ApiError('Place not found', HTTP_STATUS.NOT_FOUND);
  }
  return place;
};

