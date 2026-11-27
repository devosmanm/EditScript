import { z } from 'zod';

export const envSchema = z.object({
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
});

export type Env = z.infer<typeof envSchema>;
