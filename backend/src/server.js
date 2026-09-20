import { createApp } from './app.js';
import { env } from './config/env.js';
import { prisma } from './db/prisma.js';

const app = createApp();

const server = app.listen(env.port, () => {
  console.log(`☕ Coffee Shop running at http://localhost:${env.port}`);
  console.log(`   Environment : ${env.NODE_ENV}`);
  console.log(`   Database    : ${env.isProduction ? 'PostgreSQL' : 'local (see DATABASE_URL)'}`);
});

// Clear message for common listen failures (port already in use, permissions…).
server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(
      `❌ Port ${env.port} is already in use. Set PORT in backend/.env to use another port.`,
    );
  } else {
    console.error('❌ Failed to start the server:', error);
  }
  process.exit(1);
});

// Log stray async rejections instead of crashing silently.
process.on('unhandledRejection', (reason) => {
  console.error('❌ Unhandled promise rejection:', reason);
});

/** Graceful shutdown: stop accepting requests, close the DB, then exit. */
async function shutdown(signal) {
  console.log(`\n${signal} received — shutting down gracefully…`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
  // Force-exit if connections refuse to close (e.g. hung clients).
  setTimeout(() => process.exit(1), 10_000).unref();
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
