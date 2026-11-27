import { randomUUID } from 'node:crypto';
import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';

// One identifier for the whole test run. Every record a test creates carries it (in the email
// domain), so cleanup can remove exactly this run's records and nothing else.
const TEST_RUN_ID = randomUUID().replaceAll('-', '').slice(0, 8);

export default defineConfig(({ mode }) => {
  // Load server/.env (for DATABASE_URL). Real environment variables, such as in CI, still win.
  const fileEnv = loadEnv(mode, process.cwd(), '');
  return {
    test: {
      environment: 'node',
      include: ['src/**/*.test.ts'],
      setupFiles: ['src/tests/setup.ts'],
      // Tests that touch the database share one hosted database; run files one at a time.
      fileParallelism: false,
      // The dev database is hosted remotely, so each query has real network latency.
      testTimeout: 30_000,
      hookTimeout: 60_000,
      env: {
        DATABASE_URL: process.env['DATABASE_URL'] ?? fileEnv['DATABASE_URL'] ?? '',
        NODE_ENV: 'test',
        APP_ORIGIN: 'http://localhost:5173',
        AUTH_RATE_LIMIT_MAX: '1000',
        TEST_RUN_ID,
      },
    },
  };
});
