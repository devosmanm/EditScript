import type { RequestHandler } from 'express';
import { rateLimit } from 'express-rate-limit';
import { AppError } from '../shared/errors/app-error.js';

type LimiterOptions = { windowMs: number; limit: number };

/**
 * In-memory limiter keyed by client IP. Fine for a single server process.
 * If we ever run several instances, move the counters to a shared store.
 */
export function createRateLimiter({ windowMs, limit }: LimiterOptions): RequestHandler {
  return rateLimit({
    windowMs,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (_req, _res, next) => {
      next(new AppError(429, 'RATE_LIMITED', 'Too many attempts. Please try again later.'));
    },
  });
}
