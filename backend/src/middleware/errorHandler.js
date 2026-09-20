import { Prisma } from '@prisma/client';
import { env } from '../config/env.js';

/** Fatal error handler (keep last in the middleware chain). No `next` on purpose. */
export function errorHandler(err, req, res, _next) {
  let status = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let details = err.details;

  // Translate common Prisma errors into clean HTTP responses.
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      status = 409;
      message = 'A record with the same unique value already exists.';
    } else if (err.code === 'P2025') {
      status = 404;
      message = 'The requested record was not found.';
    } else if (err.code === 'P2003') {
      status = 400;
      message = 'The request references a record that does not exist.';
    }
  } else if (err instanceof Prisma.PrismaClientValidationError) {
    status = 400;
    message = 'Invalid data sent to the database.';
  }

  // Never leak internals to clients in production.
  if (env.isProduction && status >= 500) {
    message = 'Internal server error';
  }

  if (status >= 500) {
    console.error('[error]', err);
  } else {
    console.warn(`[http ${status}] ${message}`);
  }

  res.status(status).json({
    success: false,
    error: {
      message,
      ...(details !== undefined ? { details } : {}),
    },
  });
}
