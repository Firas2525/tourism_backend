import pg from 'pg';
import { ENV } from './env.js';

const { Pool } = pg;

export const pool = new Pool({
  connectionString: ENV.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
});

export const query = (text, params) => pool.query(text, params);

// Geographical reference center for Syria (Damascus)
export const DEFAULT_SYRIA_LAT = 33.5138;
export const DEFAULT_SYRIA_LON = 36.2765;

export const initDB = async () => {
  try {
    const client = await pool.connect();
    console.log('✅ Connected to Neon PostgreSQL successfully!');

    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        phone VARCHAR(50) DEFAULT '',
        role VARCHAR(50) DEFAULT 'user',
        latitude DOUBLE PRECISION,
        longitude DOUBLE PRECISION,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS places (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        name_en VARCHAR(255),
        name_ar VARCHAR(255),
        description TEXT NOT NULL,
        description_en TEXT,
        description_ar TEXT,
        category VARCHAR(100) NOT NULL DEFAULT 'landmarks',
        city_en VARCHAR(120),
        city_ar VARCHAR(120),
        address_en VARCHAR(255),
        address_ar VARCHAR(255),
        rating DOUBLE PRECISION,
        price_range VARCHAR(20),
        ticket_price DOUBLE PRECISION,
        latitude DOUBLE PRECISION NOT NULL,
        longitude DOUBLE PRECISION NOT NULL,
        opening_hours VARCHAR(120),
        opening_hours_en VARCHAR(120),
        opening_hours_ar VARCHAR(120),
        images TEXT[] DEFAULT '{}',
        featured BOOLEAN DEFAULT false,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS bookings (
        id SERIAL PRIMARY KEY,
        user_id INT REFERENCES users(id) ON DELETE CASCADE,
        place_id INT REFERENCES places(id) ON DELETE CASCADE,
        booking_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        visit_date TIMESTAMP WITH TIME ZONE NOT NULL,
        number_of_persons INT DEFAULT 1,
        total_amount DOUBLE PRECISION NOT NULL,
        status VARCHAR(50) DEFAULT 'confirmed',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS payments (
        id SERIAL PRIMARY KEY,
        booking_id INT REFERENCES bookings(id) ON DELETE CASCADE,
        user_id INT REFERENCES users(id) ON DELETE CASCADE,
        amount DOUBLE PRECISION NOT NULL,
        payment_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        payment_method VARCHAR(100) DEFAULT 'pay_at_gate',
        status VARCHAR(50) DEFAULT 'pending',
        transaction_id VARCHAR(100) DEFAULT ''
      );

      CREATE TABLE IF NOT EXISTS tickets (
        id SERIAL PRIMARY KEY,
        booking_id INT UNIQUE REFERENCES bookings(id) ON DELETE CASCADE,
        user_id INT REFERENCES users(id) ON DELETE CASCADE,
        place_id INT REFERENCES places(id) ON DELETE CASCADE,
        ticket_number VARCHAR(100) UNIQUE NOT NULL,
        issue_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        visit_date TIMESTAMP WITH TIME ZONE NOT NULL,
        number_of_persons INT DEFAULT 1,
        status VARCHAR(50) DEFAULT 'valid',
        used_at TIMESTAMP WITH TIME ZONE,
        validated_by INT REFERENCES users(id),
        qr_code_data TEXT NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS favorites (
        id SERIAL PRIMARY KEY,
        user_id INT REFERENCES users(id) ON DELETE CASCADE,
        place_id INT REFERENCES places(id) ON DELETE CASCADE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        UNIQUE(user_id, place_id)
      );

      CREATE TABLE IF NOT EXISTS reviews (
        id SERIAL PRIMARY KEY,
        user_id INT REFERENCES users(id) ON DELETE CASCADE,
        place_id INT REFERENCES places(id) ON DELETE CASCADE,
        rating INT NOT NULL CHECK(rating >= 1 AND rating <= 5),
        comment TEXT NOT NULL,
        comment_en TEXT,
        comment_ar TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `);

    // Ensure nullable bilingual columns exist without forcing fake defaults
    await client.query(`
      ALTER TABLE places ADD COLUMN IF NOT EXISTS name_en VARCHAR(255);
      ALTER TABLE places ADD COLUMN IF NOT EXISTS name_ar VARCHAR(255);
      ALTER TABLE places ADD COLUMN IF NOT EXISTS description_en TEXT;
      ALTER TABLE places ADD COLUMN IF NOT EXISTS description_ar TEXT;
      ALTER TABLE places ADD COLUMN IF NOT EXISTS city_en VARCHAR(120);
      ALTER TABLE places ADD COLUMN IF NOT EXISTS city_ar VARCHAR(120);
      ALTER TABLE places ADD COLUMN IF NOT EXISTS address_en VARCHAR(255);
      ALTER TABLE places ADD COLUMN IF NOT EXISTS address_ar VARCHAR(255);
      ALTER TABLE places ADD COLUMN IF NOT EXISTS opening_hours_en VARCHAR(120);
      ALTER TABLE places ADD COLUMN IF NOT EXISTS opening_hours_ar VARCHAR(120);
      ALTER TABLE places ALTER COLUMN rating DROP DEFAULT;
      ALTER TABLE places ALTER COLUMN price_range DROP DEFAULT;
      ALTER TABLE places ALTER COLUMN ticket_price DROP DEFAULT;
      ALTER TABLE places ALTER COLUMN opening_hours DROP DEFAULT;
      ALTER TABLE places ALTER COLUMN opening_hours_en DROP DEFAULT;
      ALTER TABLE places ALTER COLUMN opening_hours_ar DROP DEFAULT;
      ALTER TABLE places ALTER COLUMN city_en DROP DEFAULT;
      ALTER TABLE places ALTER COLUMN city_ar DROP DEFAULT;
      ALTER TABLE places ALTER COLUMN address_en DROP DEFAULT;
      ALTER TABLE places ALTER COLUMN address_ar DROP DEFAULT;
      ALTER TABLE reviews ADD COLUMN IF NOT EXISTS comment_en TEXT;
      ALTER TABLE reviews ADD COLUMN IF NOT EXISTS comment_ar TEXT;
    `);

    client.release();
  } catch (err) {
    console.error('❌ Neon PostgreSQL initialization failed:', err.message);
  }
};
