import { initDB, query, pool, SYRIA_SEED_PLACES, DEFAULT_SYRIA_LAT, DEFAULT_SYRIA_LON } from '../config/db.js';

const seedFullData = async () => {
  try {
    console.log('🇸🇾 Migrating & seeding Syria bilingual tourism places in Neon PostgreSQL...');
    await initDB();

    // Update all demo/legacy Alexandria user coordinates to Damascus, Syria
    await query(
      `UPDATE users SET latitude = $1, longitude = $2 WHERE latitude BETWEEN 31.0 AND 31.5 AND longitude BETWEEN 29.5 AND 30.5`,
      [DEFAULT_SYRIA_LAT, DEFAULT_SYRIA_LON]
    );

    // Clear old Alexandria places and insert real bilingual Syrian places
    await query('DELETE FROM places');

    for (const p of SYRIA_SEED_PLACES) {
      await query(
        `INSERT INTO places (
          name, name_en, name_ar,
          description, description_en, description_ar,
          category, city_en, city_ar, address_en, address_ar,
          rating, price_range, ticket_price, latitude, longitude,
          opening_hours, opening_hours_en, opening_hours_ar,
          images, featured
        ) VALUES (
          $1, $1, $2,
          $3, $3, $4,
          $5, $6, $7, $8, $9,
          $10, $11, $12, $13, $14,
          $15, $15, $16,
          $17, $18
        )`,
        [
          p.nameEn,
          p.nameAr,
          p.descriptionEn,
          p.descriptionAr,
          p.category,
          p.cityEn,
          p.cityAr,
          p.addressEn,
          p.addressAr,
          p.rating,
          p.priceRange,
          p.ticketPrice,
          p.latitude,
          p.longitude,
          p.openingHoursEn,
          p.openingHoursAr,
          p.images,
          p.featured,
        ]
      );
    }

    console.log(`✅ Successfully seeded ${SYRIA_SEED_PLACES.length} bilingual Syrian places across 4 categories (landmarks, restaurants, hotels, shops)!`);
    await pool.end();
    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding failed:', err);
    process.exit(1);
  }
};

seedFullData();
