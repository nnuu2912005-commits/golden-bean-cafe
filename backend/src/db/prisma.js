import { PrismaClient } from '@prisma/client';
import { env } from '../config/env.js';

/**
 * Single shared PrismaClient instance.
 * In production the URL comes from DATABASE_URL; the url override here keeps
 * configuration in one place (src/config/env.js).
 */
export const prisma = new PrismaClient({
  datasources: { db: { url: env.databaseUrl } },
  log: env.isTest ? ['error'] : env.isProduction ? ['warn', 'error'] : ['query', 'warn', 'error'],
});
