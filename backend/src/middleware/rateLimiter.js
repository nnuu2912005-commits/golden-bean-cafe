import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';

const jsonMessage = (message) => ({ success: false, error: { message } });

/**
 * Shared rate-limit helpers.
 *
 * Limits are keyed by IP. Disabled in the test environment so automated
 * tests never get throttled by their own requests.
 */
const make = (windowMs, limit, message) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: jsonMessage(message),
    skip: () => env.isTest,
  });

/** Admin writes (POST/PUT/DELETE /api/menu) — strictest, brute-force guard. */
export const adminLimiter = make(15 * 60 * 1000, 30, 'Too many admin requests. Try again later.');

/** Contact form submissions — anti-spam. */
export const contactLimiter = make(
  60 * 60 * 1000,
  10,
  'Too many messages from this IP. Please try again in an hour.',
);

/** Order creation — abuse guard. */
export const ordersLimiter = make(
  15 * 60 * 1000,
  60,
  'Too many orders from this IP. Try again later.',
);
