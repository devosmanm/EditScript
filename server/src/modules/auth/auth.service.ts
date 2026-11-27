import { env } from '../../config/env.js';
import { Prisma } from '../../generated/prisma/client.js';
import {
  hashPassword,
  verifyAgainstDummyHash,
  verifyPassword,
} from '../../infrastructure/crypto/password.js';
import {
  generateSessionToken,
  hashSessionToken,
} from '../../infrastructure/crypto/session-token.js';
import { AppError } from '../../shared/errors/app-error.js';
import { listWorkspacesForUser } from '../workspaces/index.js';
import type { LoginInput, RegisterInput } from './auth.schema.js';
import {
  createAccount,
  createSession,
  deleteExpiredSessionsForUser,
  deleteSessionById,
  deleteSessionByTokenHash,
  findSessionByTokenHash,
  findUserById,
  findUserWithPasswordByEmail,
} from './auth.repository.js';
import type { IssuedSession, SessionIdentity, UserDto } from './auth.types.js';

const DAY_MS = 24 * 60 * 60 * 1000;

function newSession(now: Date) {
  const token = generateSessionToken();
  return {
    token,
    tokenHash: hashSessionToken(token),
    expiresAt: new Date(now.getTime() + env.SESSION_TTL_DAYS * DAY_MS),
  };
}

function toUserDto(user: { id: string; email: string; createdAt: Date }): UserDto {
  return { id: user.id, email: user.email, createdAt: user.createdAt.toISOString() };
}

function isUniqueViolation(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002';
}

export async function registerUser(
  input: RegisterInput,
): Promise<{ user: UserDto; session: IssuedSession }> {
  const now = new Date();
  const session = newSession(now);
  const passwordHash = await hashPassword(input.password);

  try {
    const user = await createAccount({
      email: input.email,
      passwordHash,
      workspaceName: 'Personal workspace',
      sessionTokenHash: session.tokenHash,
      sessionExpiresAt: session.expiresAt,
    });
    return {
      user: toUserDto(user),
      session: { token: session.token, expiresAt: session.expiresAt },
    };
  } catch (error) {
    // The unique index on email is the real guard; this turns a race into a clean 409.
    if (isUniqueViolation(error)) {
      throw new AppError(409, 'CONFLICT', 'An account with this email already exists.');
    }
    throw error;
  }
}

export async function loginUser(
  input: LoginInput,
): Promise<{ user: UserDto; session: IssuedSession }> {
  const found = await findUserWithPasswordByEmail(input.email);

  // Same error, and similar timing, for "no such email" and "wrong password".
  if (!found) {
    await verifyAgainstDummyHash(input.password);
    throw new AppError(401, 'UNAUTHENTICATED', 'Invalid email or password.');
  }
  if (!(await verifyPassword(found.passwordHash, input.password))) {
    throw new AppError(401, 'UNAUTHENTICATED', 'Invalid email or password.');
  }

  const now = new Date();
  const session = newSession(now);
  await deleteExpiredSessionsForUser(found.id, now);
  await createSession({
    userId: found.id,
    tokenHash: session.tokenHash,
    expiresAt: session.expiresAt,
  });

  return {
    user: toUserDto(found),
    session: { token: session.token, expiresAt: session.expiresAt },
  };
}

export async function logoutSession(token: string): Promise<void> {
  await deleteSessionByTokenHash(hashSessionToken(token));
}

/** Returns the identity for a valid, unexpired session token; otherwise null. */
export async function authenticateSessionToken(token: string): Promise<SessionIdentity | null> {
  const session = await findSessionByTokenHash(hashSessionToken(token));
  if (!session) return null;

  if (session.expiresAt.getTime() <= Date.now()) {
    await deleteSessionById(session.id);
    return null;
  }
  return { userId: session.userId, sessionId: session.id };
}

export async function getCurrentUser(userId: string) {
  const user = await findUserById(userId);
  if (!user) throw new AppError(401, 'UNAUTHENTICATED', 'Authentication required.');
  const workspaces = await listWorkspacesForUser(userId);
  return { user: toUserDto(user), workspaces };
}
