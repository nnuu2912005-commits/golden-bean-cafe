import 'dotenv/config';

function parsePort(value) {
  const port = Number.parseInt(value ?? '', 10);
  return Number.isInteger(port) && port > 0 && port < 65536 ? port : 3000;
}

function requireEnv(name) {
  const value = process.env[name];
  if (!value || value.trim() === '') {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

const isProduction = process.env.NODE_ENV === 'production';

/**
 * Central place for runtime configuration.
 * Everything the app needs comes from here — never from process.env directly.
 */
export const env = Object.freeze({
  NODE_ENV: process.env.NODE_ENV ?? 'development',
  isProduction,
  isTest: process.env.NODE_ENV === 'test',
  port: parsePort(process.env.PORT),

  /** PostgreSQL for production, `file:./dev.db` SQLite fallback for local dev. */
  databaseUrl:
    process.env.DATABASE_URL ?? (isProduction ? requireEnv('DATABASE_URL') : 'file:./dev.db'),

  /** Comma-separated origins, or '*' for any. */
  corsOrigin: process.env.CORS_ORIGIN ?? '*',

  adminApiKey: isProduction ? requireEnv('ADMIN_API_KEY') : (process.env.ADMIN_API_KEY ?? ''),
});
