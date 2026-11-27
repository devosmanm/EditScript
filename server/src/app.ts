import cookieParser from 'cookie-parser';
import express, { Router } from 'express';
import helmet from 'helmet';
import { pinoHttp } from 'pino-http';
import { env } from './config/env.js';
import {
  createSafeHttpClient,
  type SafeHttpClient,
} from './infrastructure/http/safe-http-client.js';
import { serializeRequest, serializeResponse } from './infrastructure/logging/http-serializers.js';
import { logger } from './infrastructure/logging/logger.js';
import { requireTrustedOrigin } from './middleware/csrf-origin.js';
import { errorHandler, notFoundHandler } from './middleware/error-handler.js';
import { requestId } from './middleware/request-id.js';
import { requireAuth } from './middleware/require-auth.js';
import { requireWorkspace } from './middleware/require-workspace.js';
import { authRouter } from './modules/auth/auth.routes.js';
import { collectionsRouter, foldersRouter } from './modules/collections/collections.routes.js';
import { createConcurrencyLimiter } from './modules/execution/concurrency-limiter.js';
import { createExecutionService } from './modules/execution/execution.service.js';
import { createExecutionRouter } from './modules/execution/execution.routes.js';
import { healthRouter } from './modules/health/health.routes.js';
import { requestsRouter } from './modules/requests/requests.routes.js';
import { workspacesRouter } from './modules/workspaces/workspaces.routes.js';
import {
  JSON_LIMIT_AUTH,
  JSON_LIMIT_DEFAULT,
  JSON_LIMIT_REQUESTS,
  MAX_CONCURRENT_EXECUTIONS_GLOBAL,
  MAX_CONCURRENT_EXECUTIONS_PER_USER,
} from './shared/limits.js';

export type AppOptions = {
  /**
   * Tests only. The application always uses the strict client, which refuses private, local and
   * reserved destinations. This is a parameter in code, never an environment setting, so no
   * configuration can loosen it in a running server.
   */
  httpClient?: SafeHttpClient;
  /** Tests only: overrides the on/off switch from the environment. */
  executionEnabled?: boolean;
};

export function createApp(options: AppOptions = {}): express.Express {
  const app = express();

  app.disable('x-powered-by');
  app.use(requestId);
  app.use(
    pinoHttp({
      logger,
      genReqId: (req) => String(req.id),
      // Log only safe fields: no headers, and no query string (it can carry API keys).
      serializers: { req: serializeRequest, res: serializeResponse },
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

  const executionService = createExecutionService({
    httpClient: options.httpClient ?? createSafeHttpClient(),
    limiter: createConcurrencyLimiter({
      perUser: MAX_CONCURRENT_EXECUTIONS_PER_USER,
      global: MAX_CONCURRENT_EXECUTIONS_GLOBAL,
    }),
    enabled: options.executionEnabled ?? env.EXECUTION_ENABLED,
  });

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
  workspaceScoped.use(
    '/executions',
    express.json({ limit: JSON_LIMIT_REQUESTS }),
    createExecutionRouter(executionService),
  );
  app.use('/api/v1/workspaces/:workspaceId', workspaceScoped);

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
