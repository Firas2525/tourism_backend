import { initDB, pool } from '../config/db.js';

const seed = async () => {
  try {
    console.log('Seeding Neon PostgreSQL database...');
    await initDB();
    console.log('Seeding completed successfully!');
    await pool.end();
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seed();
