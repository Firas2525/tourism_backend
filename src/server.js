import app from './app.js';
import { initDB } from './config/db.js';
import { ENV } from './config/env.js';

const startServer = async () => {
  await initDB();

  const server = app.listen(ENV.PORT, () => {
    console.log(`===============================================`);
    console.log(`🚀 Smart Tourism Syria Backend Server is running!`);
    console.log(`📡 URL: http://localhost:${ENV.PORT}`);
    console.log(`🏥 Health Check: http://localhost:${ENV.PORT}/health`);
    console.log(`🐘 Database: Neon Serverless PostgreSQL`);
    console.log(`⚙️  Environment: ${ENV.NODE_ENV}`);
    console.log(
      `🤖 AI Engine (Cohere): ${ENV.COHERE_API_KEY ? 'Configured' : 'NOT CONFIGURED (COHERE_API_KEY missing)'}`
    );
    console.log(`===============================================`);
  });

  const shutdown = () => {
    console.log('\n🛑 Gracefully shutting down...');
    server.close(() => {
      console.log('💥 Process terminated');
      process.exit(0);
    });
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
};

startServer();
