import pg from 'pg';
import bcrypt from 'bcryptjs';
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

export const initDB = async () => {
  try {
    const client = await pool.connect();
    console.log('✅ Connected to Neon PostgreSQL successfully!');

    // Create Tables matching UML Class Diagram
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        phone VARCHAR(50) DEFAULT '',
        role VARCHAR(50) DEFAULT 'user',
        latitude DOUBLE PRECISION DEFAULT 31.2001,
        longitude DOUBLE PRECISION DEFAULT 29.9187,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS places (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        description TEXT NOT NULL,
        category VARCHAR(100) NOT NULL DEFAULT 'Historical',
        rating DOUBLE PRECISION DEFAULT 4.5,
        price_range VARCHAR(20) DEFAULT '$$',
        ticket_price DOUBLE PRECISION DEFAULT 50.0,
        latitude DOUBLE PRECISION NOT NULL,
        longitude DOUBLE PRECISION NOT NULL,
        opening_hours VARCHAR(100) DEFAULT '09:00 AM - 08:00 PM',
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
        payment_method VARCHAR(100) DEFAULT 'credit_card',
        status VARCHAR(50) DEFAULT 'completed',
        transaction_id VARCHAR(100) NOT NULL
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
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `);

    // Auto-seed admin, demo tourist, and Alexandria landmarks if empty
    const { rows: usersCount } = await client.query('SELECT COUNT(*) FROM users');
    if (parseInt(usersCount[0].count) === 0) {
      const hashedPassword = await bcrypt.hash('admin123', 12);
      await client.query(
        `INSERT INTO users (name, email, password, role, phone, latitude, longitude)
         VALUES 
          ('Tourism Admin Officer', 'admin@tourism.edu', $1, 'admin', '+201000000001', 31.2001, 29.9187),
          ('Ahmed Tourist', 'tourist@tourism.edu', $1, 'user', '+201000000002', 31.2156, 29.9553)`,
        [hashedPassword]
      );
      console.log('✅ Auto-seeded Admin & Demo Tourist');
    }

    const { rows: placesCount } = await client.query('SELECT COUNT(*) FROM places');
    if (parseInt(placesCount[0].count) === 0) {
      await client.query(`
        INSERT INTO places (name, description, category, rating, price_range, ticket_price, latitude, longitude, opening_hours, images, featured)
        VALUES 
        (
          'قلعة قايتباي (Citadel of Qaitbay)',
          'قلعة دفاعية تاريخية شُيدت في القرن الخامس عشر الميلادي على ساحل البحر المتوسط بموقع منارة الإسكندرية القديمة، وتعد إحدى أهم الوجهات السياحية والتاريخية.',
          'Historical', 4.8, '$$', 60.0, 31.2141, 29.8856, '09:00 AM - 06:00 PM',
          ARRAY['https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=800&q=80'],
          true
        ),
        (
          'مكتبة الإسكندرية (Bibliotheca Alexandrina)',
          'صرح ثقافي وعلمي عالمي يضم ملايين الكتب، ومتاحف للآثار والمخطوطات النادرة، وقبة سماوية بتصميم معماري فريد مستوحى من شروق الشمس.',
          'Cultural', 4.9, '$$', 70.0, 31.2089, 29.9092, '10:00 AM - 07:00 PM',
          ARRAY['https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80'],
          true
        ),
        (
          'قصر وحدائق المنتزه الملكية (Montaza Palace Gardens)',
          'مجمع حدائق ملكية شاسعة تطل على شواطئ البحر الأبيض المتوسط وتضم قصر السلاملك والحرملك، وتوفر تجربة تنزه ساحرة ومساحات خضراء هادئة.',
          'Nature', 4.7, '$', 25.0, 31.2882, 30.0159, '08:00 AM - 10:00 PM',
          ARRAY['https://images.unsplash.com/photo-1519331379826-f10be5486c6f?auto=format&fit=crop&w=800&q=80'],
          true
        ),
        (
          'المسرح الروماني (Roman Amphitheatre)',
          'أثر روماني فريد من القرن الرابع الميلادي في كوم الدكة يضم مدرجاً رخامياً نصف دائري وقاعات للمحاضرات والحمامات الرومانية التاريخية.',
          'Historical', 4.5, '$', 40.0, 31.1951, 29.9048, '09:00 AM - 05:00 PM',
          ARRAY['https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=800&q=80'],
          false
        ),
        (
          'كوبري ستانلي والكورنيش (Stanley Bridge)',
          'أشهر معالم الإسكندرية الحديثة، يتميز بتصميمه البديع وأبراجه المستوحاة من الطراز الفيكتوري وإطلالته الساحرة على البحر ليلاً للمشي والتقاط الصور.',
          'Coastal', 4.6, '$', 0.0, 31.2355, 29.9537, '24/7 مفتوح دائماً',
          ARRAY['https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80'],
          true
        ),
        (
          'النادي اليوناني البحري (Greek Club Seafood Dining)',
          'تجربة طعام بحرية فاخرة تطل مباشرة على ميناء الإسكندرية الشرقي وقلعة قايتباي مع أشهى المأكولات المتوسطية والأسماك الطازجة.',
          'Dining', 4.8, '$$$', 200.0, 31.2132, 29.8865, '12:00 PM - 12:00 AM',
          ARRAY['https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80'],
          false
        );
      `);
      console.log('✅ Auto-seeded iconic Alexandria tourist places');
    }

    client.release();
  } catch (err) {
    console.error('❌ Neon PostgreSQL initialization failed:', err.message);
  }
};
