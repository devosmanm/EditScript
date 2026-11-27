import { Router } from 'express';
import { env } from '../../config/env.js';
import { createRateLimiter } from '../../middleware/rate-limit.js';
import { createExecutionHandler } from './execution.handler.js';
import type { ExecutionService } from './execution.service.js';

const ONE_MINUTE_MS = 60 * 1000;

// Mounted under /api/v1/workspaces/:workspaceId, after requireAuth and requireWorkspace.
export function createExecutionRouter(service: ExecutionService): Router {
  const router = Router({ mergeParams: true });

  // Per user, not per IP: the point is to stop one account from flooding other people's servers.
  const perUserLimiter = createRateLimiter({
    windowMs: ONE_MINUTE_MS,
    limit: env.EXECUTION_RATE_LIMIT_PER_MINUTE,
    key: (req) => req.auth?.userId ?? 'anonymous',
  });

  router.post('/', perUserLimiter, createExecutionHandler(service));
  return router;
}
