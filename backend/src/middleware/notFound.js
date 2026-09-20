import { ApiError } from '../utils/ApiError.js';

/** Catches every request that reached no route/handler. */
export function notFound(req, res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}
