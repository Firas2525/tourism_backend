import { initDB, query, pool } from '../config/db.js';

/**
 * Strips all unverified / placeholder fields from existing places in Neon PostgreSQL:
 * - rating -> NULL (only real user reviews should populate ratings)
 * - ticket_price -> NULL (no fabricated prices)
 * - price_range -> NULL (no fabricated price tiers)
 * - opening_hours / opening_hours_en / opening_hours_ar -> NULL (no guessed hours)
 * - images -> '{}' (removes unverified Unsplash/stock images)
 * Keeps only real Syrian place names, descriptions, cities, addresses, categories, and GPS coordinates.
 */
const cleanFakeFields = async () => {
  try {
    console.log('🧹 Stripping all unverified/placeholder fields from Neon PostgreSQL...');
    await initDB();

    const { rowCount } = await query(`
      UPDATE places
      SET
        rating = NULL,
        ticket_price = NULL,
        price_range = NULL,
        opening_hours = NULL,
        opening_hours_en = NULL,
        opening_hours_ar = NULL,
        images = '{}',
        featured = false
    `);

    console.log(`✅ Cleaned ${rowCount} Syrian place records: unverified prices, ratings, hours, and stock images set to NULL/empty.`);
    await pool.end();
    process.exit(0);
  } catch (err) {
    console.error('❌ Cleanup failed:', err);
    process.exit(1);
  }
};

cleanFakeFields();
