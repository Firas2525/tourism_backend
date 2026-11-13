import mongoose from 'mongoose';

const placeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Place name is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: ['Historical', 'Cultural', 'Coastal', 'Dining', 'Shopping', 'Entertainment', 'Nature'],
      default: 'Historical',
    },
    rating: {
      type: Number,
      default: 4.5,
      min: 1,
      max: 5,
    },
    priceRange: {
      type: String,
      enum: ['$', '$$', '$$$'],
      default: '$$',
    },
    ticketPrice: {
      type: Number,
      default: 50, // in local currency (EGP / USD)
    },
    latitude: {
      type: Number,
      required: [true, 'Latitude is required'],
    },
    longitude: {
      type: Number,
      required: [true, 'Longitude is required'],
    },
    openingHours: {
      type: String,
      default: '09:00 AM - 08:00 PM',
    },
    images: {
      type: [String],
      default: [],
    },
    featured: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Geo spatial index for querying nearby places
placeSchema.index({ latitude: 1, longitude: 1 });

export const Place = mongoose.model('Place', placeSchema);

