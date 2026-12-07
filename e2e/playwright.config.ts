import { randomBytes } from 'node:crypto';
import { defineConfig } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import { API_PORT, OUTBOX_URL, WEB_PORT, WEB_URL } from './constants';

// Real-browser tests for DevAPI Studio. They start their OWN copies of the API and the web app on
// separate ports, so they never disturb (or depend on) a development server that is already
// running, and they can raise the sign-in rate limit that would otherwise stop repeated runs.
//
//   npm run e2e -w e2e
//
// Every account a run creates carries this run's id in its email. The teardown removes exactly
// those accounts and nothing else (see cleanup.ts). The API uses the database named in
// server/.env, which for local work is the hosted development database.

// One id for the whole run. Set before the workers start, so they all read the same value.
const runId = process.env['E2E_RUN_ID'] ?? randomBytes(4).toString('hex');
process.env['E2E_RUN_ID'] = runId;

export default defineConfig({
  testDir: './tests',
  outputDir: './test-results',
  // One browser at a time: the tests share one database and one API process.
  workers: 1,
  fullyParallel: false,
  retries: 0,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'playwright-report' }]],
  globalTeardown: './cleanup.ts',
  use: {
    baseURL: WEB_URL,
    // The Chrome that is already installed. In CI, set E2E_BROWSER_CHANNEL=chromium after
    // `npx playwright install chromium`.
    channel: process.env['E2E_BROWSER_CHANNEL'] ?? 'chrome',
    viewport: { width: 1440, height: 900 },
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: [
    {
      command: 'npx tsx --env-file-if-exists=.env src/server.ts',
      cwd: '../server',
      url: `http://localhost:${API_PORT}/api/v1/health/live`,
      // Always our own process, so these settings are the ones in force.
      reuseExistingServer: false,
      timeout: 120_000,
      env: {
        NODE_ENV: 'development',
        PORT: String(API_PORT),
        APP_ORIGIN: WEB_URL,
        AUTH_RATE_LIMIT_MAX: '1000',
        // Mail goes to a folder, and accounts must confirm their address, as in production.
        EMAIL_PROVIDER: 'file',
        EMAIL_OUTBOX_DIR: fileURLToPath(OUTBOX_URL),
        REQUIRE_VERIFIED_EMAIL: 'true',
        LOG_LEVEL: 'warn',
      },
    },
    {
      command: `npx vite --port ${WEB_PORT} --strictPort --bypass-lock`,
      cwd: '../client',
      url: WEB_URL,
      reuseExistingServer: false,
      timeout: 120_000,
      env: { API_URL: `http://localhost:${API_PORT}` },
    },
  ],
});
