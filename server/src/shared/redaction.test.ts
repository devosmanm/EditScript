import { describe, expect, it } from 'vitest';
import { REDACTED, redactHeaderObject, redactHeaders, redactUrl } from './redaction.js';

describe('redactHeaders', () => {
  it('hides credential values and keeps everything else, including order and duplicates', () => {
    const result = redactHeaders([
      { name: 'Content-Type', value: 'application/json' },
      { name: 'Authorization', value: 'Bearer SECRET-1' },
      { name: 'cookie', value: 'sid=SECRET-2' },
      { name: 'Set-Cookie', value: 'a=SECRET-3; HttpOnly' },
      { name: 'Set-Cookie', value: 'b=SECRET-4' },
      { name: 'X-API-KEY', value: 'SECRET-5' },
      { name: 'WWW-Authenticate', value: 'Bearer realm="x"' },
      { name: 'X-Trace', value: 'visible' },
    ]);
    expect(result.map((h) => h.value)).toEqual([
      'application/json',
      REDACTED,
      REDACTED,
      REDACTED,
      REDACTED,
      REDACTED,
      REDACTED,
      'visible',
    ]);
    expect(JSON.stringify(result)).not.toMatch(/SECRET/);
    expect(result.map((h) => h.name)).toContain('Set-Cookie');
  });

  it('does not change the input', () => {
    const input = [{ name: 'Authorization', value: 'Bearer x' }];
    redactHeaders(input);
    expect(input[0]?.value).toBe('Bearer x');
  });
});

describe('redactHeaderObject', () => {
  it('hides credential headers in a plain object, whatever the casing', () => {
    const result = redactHeaderObject({
      Authorization: 'Bearer SECRET',
      COOKIE: ['a=1', 'b=2'],
      'set-cookie': ['c=3'],
      Accept: 'text/plain',
    });
    expect(result).toEqual({
      Authorization: REDACTED,
      COOKIE: REDACTED,
      'set-cookie': REDACTED,
      Accept: 'text/plain',
    });
  });
});

describe('redactUrl', () => {
  it('removes credentials and the fragment and hides sensitive query values', () => {
    const result = redactUrl(
      'https://user:pass@api.example.com/v1/items?page=2&api_key=SECRET-A&token=SECRET-B&q=hello#section',
    );
    expect(result).toBe(
      'https://api.example.com/v1/items?page=2&api_key=[REDACTED]&token=[REDACTED]&q=hello',
    );
    expect(result).not.toMatch(/SECRET|user|pass|section/);
  });

  it('hides every repeated sensitive parameter and matches names case-insensitively', () => {
    const result = redactUrl('https://a.test/?Token=SECRET-1&token=SECRET-2&X=1');
    expect(result).not.toContain('SECRET');
    expect(result).toContain('X=1');
  });

  it('leaves a URL with nothing sensitive alone', () => {
    expect(redactUrl('https://a.test/path?x=1&y=2')).toBe('https://a.test/path?x=1&y=2');
  });

  it('replaces something that is not a URL rather than echoing it', () => {
    expect(redactUrl('not a url with a SECRET')).toBe(REDACTED);
  });
});
