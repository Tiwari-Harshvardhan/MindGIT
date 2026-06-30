import { app } from './app';
import { config } from './config/index.js';
import { prisma } from './config/database.js';
import { logger } from './utils/logger.js';
import { isOpenRouterConfigured } from './config/openrouter.js';

const port = config.port;

async function startServer() {
  try {
    // Test database connection
    await prisma.$queryRaw`SELECT 1`;
    logger.info('✅ Database connected');

    // Check AI configuration
    if (isOpenRouterConfigured()) {
      logger.info('✅ OpenRouter configured with DeepSeek model');
    } else {
      logger.warn('⚠️ OpenRouter not configured. Using fallback extraction.');
      logger.warn('⚠️ Set OPENROUTER_API_KEY in .env file');
    }

    // Start server
    app.listen(port, () => {
      logger.info(`🚀 Server running on port ${port}`);
      logger.info(`📍 Health: http://localhost:${port}/health`);
      logger.info(`📍 API: http://localhost:${port}/api`);
    });
  } catch (error) {
    logger.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

// Graceful shutdown
const shutdown = async () => {
  logger.info('🛑 Shutting down gracefully...');
  await prisma.$disconnect();
  process.exit(0);
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

// Start server
startServer();