import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';

import { ENV } from './config/env.js';
import authRoutes from './modules/auth/auth.routes.js';
import usersRoutes from './modules/users/users.routes.js';
import placesRoutes from './modules/places/places.routes.js';
import recommendationsRoutes from './modules/recommendations/recommendations.routes.js';
import bookingsRoutes from './modules/bookings/bookings.routes.js';
import ticketsRoutes from './modules/tickets/tickets.routes.js';
import favoritesRoutes from './modules/favorites/favorites.routes.js';
import reviewsRoutes from './modules/reviews/reviews.routes.js';

import { notFoundHandler, globalErrorHandler } from './middlewares/error.middleware.js';
import { ApiResponse } from './utils/apiResponse.js';

const app = express();

app.use(helmet());
app.use(cors({ origin: '*' }));
app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.get('/health', (req, res) => {
  return ApiResponse.success(
    res,
    {
      status: 'healthy',
      timestamp: new Date(),
      project: 'Smart Tourism Syria API',
      aiConfigured: Boolean(ENV.COHERE_API_KEY),
      cohereModel: ENV.COHERE_MODEL,
      cloudinaryConfigured: Boolean(ENV.CLOUDINARY_CLOUD_NAME && ENV.CLOUDINARY_UPLOAD_PRESET),
      trafficApiConfigured: false,
      paymentGatewayConfigured: false,
    },
    'Smart Tourism Syria API is operational'
  );
});

app.get('/', (req, res) => {
  return res.json({
    project: 'Smart Tourism Syria - Recommendation & Reservation API',
    country: 'Syria',
    version: '1.1.0',
    aiConfigured: Boolean(ENV.COHERE_API_KEY),
    documentation: '/health',
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/places', placesRoutes);
app.use('/api/recommendations', recommendationsRoutes);
app.use('/api/bookings', bookingsRoutes);
app.use('/api/tickets', ticketsRoutes);
app.use('/api/favorites', favoritesRoutes);
app.use('/api/reviews', reviewsRoutes);

app.use(notFoundHandler);
app.use(globalErrorHandler);

export default app;
