import { z } from 'zod';

export const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().min(1).max(65535).default(3001),
    LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
    /** The browser origin allowed to call the API. Also used for the CSRF origin check. */
    APP_ORIGIN: z.url(),
    DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
    /** Max simultaneous database connections for this process. Poolers limit total connections. */
    DATABASE_POOL_MAX: z.coerce.number().int().min(1).max(20).default(5),
    /** Absolute session lifetime. A session always ends after this, however active the user is. */
    SESSION_TTL_DAYS: z.coerce.number().int().min(1).max(90).default(7),
    /** A session also ends after this long with no requests (accepted decision: 30 minutes). */
    SESSION_IDLE_MINUTES: z.coerce.number().int().min(1).max(1440).default(30),
    /** Max login/register attempts per IP per 15 minutes. */
    AUTH_RATE_LIMIT_MAX: z.coerce.number().int().min(1).default(10),
    /**
     * Master switch for sending requests to other servers. If unset it is ON for development and
     * test and OFF in production, so a deployed server never sends requests until someone
     * deliberately sets EXECUTION_ENABLED=true (after the security review: see the threat model).
     */
    EXECUTION_ENABLED: z.enum(['true', 'false']).optional(),
    /** Max requests a single user may send per minute. */
    EXECUTION_RATE_LIMIT_PER_MINUTE: z.coerce.number().int().min(1).max(10_000).default(60),
  })
  .transform((values) => ({
    ...values,
    EXECUTION_ENABLED:
      values.EXECUTION_ENABLED === undefined
        ? values.NODE_ENV !== 'production'
        : values.EXECUTION_ENABLED === 'true',
  }));

export type Env = z.infer<typeof envSchema>;
