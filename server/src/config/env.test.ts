import { describe, expect, it } from 'vitest';
import { parseEnv } from './env.js';

const VALID = {
  APP_ORIGIN: 'http://localhost:5173',
  DATABASE_URL: 'postgresql://user:pass@localhost:5432/db',
};

describe('parseEnv', () => {
  it('applies defaults and coerces numbers', () => {
    const env = parseEnv({ ...VALID, PORT: '4000' });
    expect(env.PORT).toBe(4000);
    expect(env.NODE_ENV).toBe('development');
    expect(env.LOG_LEVEL).toBe('info');
    expect(env.SESSION_TTL_DAYS).toBe(7);
    expect(env.SESSION_IDLE_MINUTES).toBe(30);
    expect(env.AUTH_RATE_LIMIT_MAX).toBe(10);
  });

  it('turns request sending on by default in development and test, but OFF in production', () => {
    expect(parseEnv({ ...VALID, NODE_ENV: 'development' }).EXECUTION_ENABLED).toBe(true);
    expect(parseEnv({ ...VALID, NODE_ENV: 'test' }).EXECUTION_ENABLED).toBe(true);
    expect(parseEnv({ ...VALID, NODE_ENV: 'production' }).EXECUTION_ENABLED).toBe(false);
  });

  it('lets request sending be set explicitly, and rejects anything but true or false', () => {
    expect(
      parseEnv({ ...VALID, NODE_ENV: 'production', EXECUTION_ENABLED: 'true' }).EXECUTION_ENABLED,
    ).toBe(true);
    expect(
      parseEnv({ ...VALID, NODE_ENV: 'development', EXECUTION_ENABLED: 'false' }).EXECUTION_ENABLED,
    ).toBe(false);
    expect(() => parseEnv({ ...VALID, EXECUTION_ENABLED: 'yes' })).toThrowError(
      /EXECUTION_ENABLED/,
    );
    expect(parseEnv(VALID).EXECUTION_RATE_LIMIT_PER_MINUTE).toBe(60);
  });

  it('fails fast, listing every problem', () => {
    expect(() => parseEnv({ PORT: 'abc', LOG_LEVEL: 'loud' })).toThrowError(
      /APP_ORIGIN[\s\S]*DATABASE_URL[\s\S]*PORT|PORT[\s\S]*APP_ORIGIN/,
    );
  });

  it('rejects a DATABASE_URL that is not a postgres URL', () => {
    expect(() => parseEnv({ ...VALID, DATABASE_URL: 'mysql://u:p@h/db' })).toThrowError(
      /DATABASE_URL/,
    );
  });

  it('does not echo secret values in error messages', () => {
    try {
      parseEnv({ ...VALID, DATABASE_URL: 'mysql://user:supersecret@h/db' });
      expect.unreachable();
    } catch (error) {
      expect(String(error)).not.toContain('supersecret');
    }
  });

  it('returns an immutable object', () => {
    expect(Object.isFrozen(parseEnv(VALID))).toBe(true);
  });
});
