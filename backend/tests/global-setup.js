import { execSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const backendRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/**
 * Runs once before the test suites: applies all Prisma migrations to a
 * dedicated SQLite test database (prisma/sqlite/test.db) so tests never
 * touch the dev database. Idempotent — `migrate deploy` is a no-op when the
 * migrations are already applied.
 */
export default function globalSetup() {
  execSync(
    'node node_modules/prisma/build/index.js migrate deploy --schema prisma/sqlite/schema.prisma',
    {
      cwd: backendRoot,
      env: { ...process.env, DATABASE_URL: 'file:./test.db', NODE_ENV: 'test' },
      stdio: 'pipe',
    },
  );
}
