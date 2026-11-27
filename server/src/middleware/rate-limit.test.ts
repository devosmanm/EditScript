import express from 'express';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createRateLimiter } from './rate-limit.js';
import { errorHandler } from './error-handler.js';
import { requestId } from './request-id.js';

describe('createRateLimiter', () => {
  it('blocks requests over the limit with the standard 429 envelope', async () => {
    const app = express();
    app.use(requestId);
    app.post('/try', createRateLimiter({ windowMs: 60_000, limit: 2 }), (_req, res) => {
      res.status(200).json({ data: 'ok' });
    });
    app.use(errorHandler);

    expect((await request(app).post('/try')).status).toBe(200);
    expect((await request(app).post('/try')).status).toBe(200);
    const blocked = await request(app).post('/try');
    expect(blocked.status).toBe(429);
    expect(blocked.body.error.code).toBe('RATE_LIMITED');
  });
});
