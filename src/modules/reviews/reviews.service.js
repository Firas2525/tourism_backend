import { Review } from './reviews.model.js';
import { Place } from '../places/places.model.js';

export const addReview = async (userId, placeId, rating, comment) => {
  const review = await Review.create({ userId, placeId, rating, comment });
  
  // Recalculate average rating for the place
  const reviews = await Review.find({ placeId });
  const avgRating = reviews.reduce((acc, curr) => acc + curr.rating, 0) / reviews.length;
  await Place.findByIdAndUpdate(placeId, { rating: Number(avgRating.toFixed(1)) });

  return review;
};

export const getPlaceReviews = async (placeId) => {
  return await Review.find({ placeId }).populate('userId', 'name').sort({ createdAt: -1 });
};

