import dotenv from 'dotenv';

dotenv.config();

const rawCohereKey = (process.env.COHERE_API_KEY || '').trim();
const isPlaceholderKey =
  !rawCohereKey ||
  rawCohereKey === 'mock_or_actual_cohere_key_here' ||
  rawCohereKey.toLowerCase().includes('mock') ||
  rawCohereKey.toLowerCase().includes('placeholder');

export const ENV = {
  PORT: process.env.PORT || 5000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  DATABASE_URL:
    process.env.DATABASE_URL ||
    'postgresql://neondb_owner:npg_BYNs0ozOaJ3C@ep-orange-tree-bevgrg1b-pooler.c-9.us-east-2.aws.neon.tech/neondb?sslmode=require',
  JWT_SECRET: process.env.JWT_SECRET || 'tourism_secret_jwt_key_2026',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  COHERE_API_KEY: isPlaceholderKey ? '' : rawCohereKey,
  COHERE_MODEL: (process.env.COHERE_MODEL || 'command-a-03-2025').trim(),
  CLOUDINARY_CLOUD_NAME: (process.env.CLOUDINARY_CLOUD_NAME || 'ddpk9jmfc').trim(),
  CLOUDINARY_UPLOAD_PRESET: (process.env.CLOUDINARY_UPLOAD_PRESET || 'firas_image').trim(),
};
