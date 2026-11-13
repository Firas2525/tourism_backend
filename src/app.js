import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';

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

// Security and utility middlewares
app.use(helmet());
app.use(cors({ origin: '*' }));
app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health Check endpoint
app.get('/health', (req, res) => {
  return ApiResponse.success(
    res,
    { status: 'healthy', timestamp: new Date(), project: 'Smart Tourism API' },
    'Smart Tourism API is operational'
  );
});

// Root Information
app.get('/', (req, res) => {
  return res.json({
    project: 'Smart Tourism Recommendation & Reservation System Backend API',
    institution: 'Arab Academy for Science, Technology & Maritime Transport (AASTMT)',
    version: '1.0.0',
    documentation: '/health',
  });
});

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/places', placesRoutes);
app.use('/api/recommendations', recommendationsRoutes);
app.use('/api/bookings', bookingsRoutes);
app.use('/api/tickets', ticketsRoutes);
app.use('/api/favorites', favoritesRoutes);
app.use('/api/reviews', reviewsRoutes);

// Error Handling
app.use(notFoundHandler);
app.use(globalErrorHandler);

export default app;
