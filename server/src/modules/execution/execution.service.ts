import type { SafeHttpClient } from '../../infrastructure/http/safe-http-client.js';
import { logger } from '../../infrastructure/logging/logger.js';
import { AppError } from '../../shared/errors/app-error.js';
import { resolveExecutionSource } from '../requests/index.js';
import type { ConcurrencyLimiter } from './concurrency-limiter.js';
import type { ExecutionRequestInput } from './execution.schema.js';
import type { ExecutionResultDto } from './execution.types.js';
import { prepareRequest } from './prepare-request.js';
import { describeBody } from './response-body.js';

/** The limits that apply to every execution. Built from validated server configuration. */
export type ExecutionLimits = {
  defaultTimeoutMs: number;
  maxTimeoutMs: number;
  maxResponseBytes: number;
  maxRedirects: number;
};

export type ExecutionDeps = {
  httpClient: SafeHttpClient;
  limiter: ConcurrencyLimiter;
  limits: ExecutionLimits;
  /** The master switch. When false nothing is ever sent, whatever else is configured. */
  enabled: boolean;
};

type ExecuteArgs = {
  userId: string;
  workspaceId: string;
  input: ExecutionRequestInput;
  /** Aborted when the caller goes away, so the outbound request is stopped too. */
  signal: AbortSignal;
};

export function createExecutionService(deps: ExecutionDeps) {
  async function execute({
    userId,
    workspaceId,
    input,
    signal,
  }: ExecuteArgs): Promise<ExecutionResultDto> {
    if (!deps.enabled) {
      throw new AppError(
        503,
        'EXECUTION_DISABLED',
        'Sending requests is turned off on this server.',
      );
    }

    // Take a slot BEFORE touching any stored credential, so a refused call never decrypts anything.
    const release = deps.limiter.acquire(userId);
    if (!release) {
      throw new AppError(
        429,
        'RATE_LIMITED',
        'Too many requests are already running. Wait for one to finish and try again.',
      );
    }

    try {
      // What to send: a saved request or the snapshot of the editor. The workspace comes from the
      // verified session, and stored credentials are decrypted here, in memory, only now.
      const source = await resolveExecutionSource(workspaceId, input);
      const prepared = prepareRequest({
        method: source.method,
        urlTemplate: source.urlTemplate,
        config: source.config,
        timeouts: { defaultMs: deps.limits.defaultTimeoutMs, maxMs: deps.limits.maxTimeoutMs },
      });

      const result = await deps.httpClient.execute(
        {
          method: prepared.method,
          url: prepared.url,
          headers: prepared.headers,
          body: prepared.body,
        },
        {
          timeoutMs: prepared.timeoutMs,
          maxResponseBytes: deps.limits.maxResponseBytes,
          maxRedirects: deps.limits.maxRedirects,
        },
        signal,
      );

      // One audit line per execution. Host only: no path, query string, headers or bodies,
      // because any of those can hold credentials.
      logger.info(
        {
          event: 'request_executed',
          userId,
          workspaceId,
          method: prepared.method,
          host: new URL(prepared.url).hostname,
          outcome: result.ok ? 'response' : 'transport_error',
          ...(result.ok
            ? { statusCode: result.response.statusCode, sizeBytes: result.response.sizeBytes }
            : { errorCode: result.error.code }),
          durationMs: result.durationMs,
        },
        'Request executed',
      );

      if (!result.ok) {
        return {
          outcome: 'transport_error',
          durationMs: result.durationMs,
          redirects: result.redirects,
          transportError: result.error,
        };
      }

      const { response } = result;
      const contentType = response.headers.find((h) => h.name.toLowerCase() === 'content-type');
      const body = describeBody(response.body, contentType?.value ?? null);
      return {
        outcome: 'response',
        durationMs: result.durationMs,
        redirects: result.redirects,
        response: {
          statusCode: response.statusCode,
          statusText: response.statusText,
          headers: response.headers,
          contentType: contentType?.value ?? null,
          bodyText: body.text,
          bodyIsBinary: body.isBinary,
          bodyTruncated: response.bodyTruncated,
          sizeBytes: response.sizeBytes,
          finalUrl: response.finalUrl,
        },
      };
    } finally {
      release();
    }
  }

  return { execute };
}

export type ExecutionService = ReturnType<typeof createExecutionService>;
