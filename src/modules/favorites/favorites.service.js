import { Favorite } from './favorites.model.js';
import { Place } from '../places/places.model.js';
import { ApiError } from '../../utils/apiError.js';
import { HTTP_STATUS } from '../../constants/httpStatusCodes.js';

export const toggleFavorite = async (userId, placeId) => {
  const existing = await Favorite.findOne({ userId, placeId });
  if (existing) {
    await Favorite.findByIdAndDelete(existing._id);
    return { isFavorite: false, message: 'Removed from favorites' };
  } else {
    await Favorite.create({ userId, placeId });
    return { isFavorite: true, message: 'Added to favorites' };
  }
};

export const getUserFavorites = async (userId) => {
  const favorites = await Favorite.find({ userId }).populate('placeId').sort({ createdAt: -1 });
  return favorites.map((f) => f.placeId).filter(Boolean);
};
