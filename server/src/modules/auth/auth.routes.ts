import { Router } from 'express';
import { env } from '../../config/env.js';
import { createRateLimiter } from '../../middleware/rate-limit.js';
import { requireAuth } from '../../middleware/require-auth.js';
import { createAccountHandlers } from './account.handler.js';
import type { AccountService } from './account.service.js';
import { createAuthHandlers, logout, putPassword } from './auth.handler.js';

const FIFTEEN_MINUTES_MS = 15 * 60 * 1000;

export function createAuthRouter(accounts: AccountService): Router {
  const router = Router();
  const handlers = createAuthHandlers(accounts);
  const account = createAccountHandlers(accounts);

  const limiter = () =>
    createRateLimiter({ windowMs: FIFTEEN_MINUTES_MS, limit: env.AUTH_RATE_LIMIT_MAX });
  const credentialLimiter = limiter();
  // Counted apart, so asking for a reset link does not use up sign-in attempts.
  const recoveryLimiter = limiter();

  router.post('/register', credentialLimiter, handlers.register);
  router.post('/login', credentialLimiter, handlers.login);
  router.post('/logout', logout);
  router.get('/me', requireAuth, handlers.me);
  // Guessing the current password is rate limited like signing in.
  router.put('/password', requireAuth, credentialLimiter, putPassword);

  router.post('/password-reset/request', recoveryLimiter, account.requestPasswordReset);
  router.post('/password-reset/confirm', recoveryLimiter, account.resetPassword);
  router.post(
    '/email-confirmation/request',
    requireAuth,
    recoveryLimiter,
    account.requestConfirmation,
  );
  router.post('/email-confirmation/confirm', recoveryLimiter, account.confirmEmail);
  router.post('/account/delete', requireAuth, credentialLimiter, account.deleteAccount);
  return router;
}
