/**
 * Runs before every test file import: points the app at the test database
 * and the known test admin key. Must run BEFORE the app modules load.
 */
process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = 'file:./test.db';
process.env.ADMIN_API_KEY = 'test-admin-key-123';
process.env.CORS_ORIGIN = '*';
