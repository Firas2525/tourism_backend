import dotenv from 'dotenv';

dotenv.config();

export const ENV = {
  PORT: process.env.PORT || 5000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  DATABASE_URL:
    process.env.DATABASE_URL ||
    'postgresql://neondb_owner:npg_BYNs0ozOaJ3C@ep-orange-tree-bevgrg1b-pooler.c-9.us-east-2.aws.neon.tech/neondb?sslmode=require',
  JWT_SECRET: process.env.JWT_SECRET || 'tourism_secret_jwt_key_2026',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  COHERE_API_KEY: process.env.COHERE_API_KEY || '',
};
