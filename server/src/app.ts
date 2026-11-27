import cookieParser from 'cookie-parser';
import express, { Router } from 'express';
import helmet from 'helmet';
import { pinoHttp } from 'pino-http';
import { logger } from './infrastructure/logging/logger.js';
import { requireTrustedOrigin } from './middleware/csrf-origin.js';
import { errorHandler, notFoundHandler } from './middleware/error-handler.js';
import { requestId } from './middleware/request-id.js';
import { JSON_LIMIT_AUTH, JSON_LIMIT_DEFAULT, JSON_LIMIT_REQUESTS } from './shared/limits.js';
import { requireAuth } from './middleware/require-auth.js';
import { requireWorkspace } from './middleware/require-workspace.js';
import { authRouter } from './modules/auth/auth.routes.js';
import { collectionsRouter, foldersRouter } from './modules/collections/collections.routes.js';
import { healthRouter } from './modules/health/health.routes.js';
import { requestsRouter } from './modules/requests/requests.routes.js';
import { workspacesRouter } from './modules/workspaces/workspaces.routes.js';

export function createApp(): express.Express {
  const app = express();

  app.disable('x-powered-by');
  app.use(requestId);
  app.use(
    pinoHttp({
      logger,
      genReqId: (req) => String(req.id),
      // Log only safe fields: no headers, and no query string (it can carry API keys).
      serializers: {
        req: (req: { id: unknown; method: string; url: string }) => ({
          id: req.id,
          method: req.method,
          path: req.url.split('?')[0],
        }),
        res: (res: { statusCode: number }) => ({ statusCode: res.statusCode }),
      },
    }),
  );
  app.use(helmet());
  app.use(cookieParser());
  app.use(requireTrustedOrigin);
  app.use('/api/v1/health', healthRouter);
  // JSON bodies are parsed per area with a limit that fits it, so an anonymous caller can never
  // make the server read a large body (only a signed-in workspace member reaches the 6 MB limit).
  app.use('/api/v1/auth', express.json({ limit: JSON_LIMIT_AUTH }), authRouter);
  app.use('/api/v1/workspaces', workspacesRouter);

  // Everything below belongs to one workspace. The URL's workspace ID is only a selector:
  // requireWorkspace accepts it only if the signed-in user is a member.
  const workspaceScoped = Router({ mergeParams: true });
  workspaceScoped.use(requireAuth, requireWorkspace);
  workspaceScoped.use(
    '/collections',
    express.json({ limit: JSON_LIMIT_DEFAULT }),
    collectionsRouter,
  );
  workspaceScoped.use('/folders', express.json({ limit: JSON_LIMIT_DEFAULT }), foldersRouter);
  workspaceScoped.use('/requests', express.json({ limit: JSON_LIMIT_REQUESTS }), requestsRouter);
  app.use('/api/v1/workspaces/:workspaceId', workspaceScoped);

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
