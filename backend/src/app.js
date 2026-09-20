import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env.js';
import apiRoutes from './routes/index.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendDir = path.resolve(__dirname, '../../frontend');

export function createApp() {
  const app = express();

  // Hide the framework signature header (helmet does not remove it).
  app.disable('x-powered-by');

  // Security headers (incl. a sensible CSP for the static frontend).
  app.use(helmet());

  // CORS — allowed origins come from CORS_ORIGIN (comma-separated or '*').
  app.use(
    cors({
      origin:
        env.corsOrigin === '*' ? true : env.corsOrigin.split(',').map((origin) => origin.trim()),
    }),
  );

  app.use(express.json({ limit: '100kb' }));
  app.use(morgan(env.isProduction ? 'combined' : 'dev'));

  // REST API
  app.use('/api', apiRoutes);

  // Static frontend (index.html, /menu, /about, /contact)
  app.use(express.static(frontendDir));

  // Everything else → JSON 404
  app.use(notFound);

  // Central error handler — stay the last middleware.
  app.use(errorHandler);

  return app;
}
