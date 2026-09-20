import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    globals: false,
    globalSetup: './tests/global-setup.js',
    setupFiles: ['./tests/setup.js'],
    fileParallelism: false, // all suites share one SQLite test DB + Prisma client
    testTimeout: 15000,
    hookTimeout: 30000,
  },
});
