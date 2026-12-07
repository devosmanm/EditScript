// Shared by the Playwright config and the tests.
export const API_PORT = 3101;
export const WEB_PORT = 5174;
export const WEB_URL = `http://localhost:${WEB_PORT}`;
export const PASSWORD = 'correct-horse-battery-staple';
/** Where the test API writes its mail, so tests can follow the links. Never committed. */
export const OUTBOX_URL = new URL('./.outbox/', import.meta.url);
