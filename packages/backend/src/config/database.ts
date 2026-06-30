import { PrismaClient } from '@prisma/client';
import { config } from './index.js';

export const prisma = new PrismaClient({
  datasources: {
    db: {
      url: config.database.url,
    },
  },
});

// Handle connection events
prisma.$connect()
  .then(() => console.log('✅ Database connected'))
  .catch((error: Error) => console.error('❌ Database connection failed:', error));