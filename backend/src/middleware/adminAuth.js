import crypto from 'node:crypto';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

function safeEqual(a, b) {
  const left = Buffer.from(String(a ?? ''));
  const right = Buffer.from(String(b ?? ''));
  if (left.length !== right.length) return false;
  return crypto.timingSafeEqual(left, right);
}

/**
 * Protects admin routes (POST / PUT / DELETE /api/menu).
 * Accepts the key via the `x-admin-key` request header.
 * Comparison is constant-time to avoid timing attacks.
 */
export function adminAuth(req, res, next) {
  const supplied = req.get('x-admin-key');

  if (!env.adminApiKey || !safeEqual(env.adminApiKey, supplied)) {
    return next(new ApiError(401, 'Unauthorized: a valid x-admin-key header is required'));
  }

  return next();
}
