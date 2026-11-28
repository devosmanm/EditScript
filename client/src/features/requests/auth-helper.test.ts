import { describe, expect, it } from 'vitest';
import {
  apiKeyProblems,
  basicValue,
  describeAuthorization,
  isEncryptedHeaderName,
  isVariableReference,
  sendsOverHttp,
  withAuthorization,
  withRow,
} from './auth-helper';
import { SECRET_MASK, type KeyValueRow } from './types';

const row = (key: string, value: string, extra: Partial<KeyValueRow> = {}): KeyValueRow => ({
  key,
  value,
  enabled: true,
  ...extra,
});

describe('describeAuthorization', () => {
  it('sees no header, a bearer token and a custom scheme', () => {
    expect(describeAuthorization([])).toEqual({ kind: 'none' });
    expect(describeAuthorization([row('Accept', 'x')])).toEqual({ kind: 'none' });
    expect(
      describeAuthorization([row('Accept', 'x'), row('authorization', 'Bearer abc.def')]),
    ).toEqual({
      kind: 'bearer',
      index: 1,
      enabled: true,
      token: 'abc.def',
    });
    expect(describeAuthorization([row('Authorization', 'Digest realm="x"')]).kind).toBe('other');
  });

  it('reads a bearer token given as a variable', () => {
    expect(describeAuthorization([row('Authorization', 'Bearer {{token}}')])).toMatchObject({
      kind: 'bearer',
      token: '{{token}}',
    });
  });

  it('decodes Basic credentials, including a colon in the password and non-ASCII text', () => {
    const value = basicValue('ada', 'p:ss wörd ✓') as string;
    expect(describeAuthorization([row('Authorization', value)])).toMatchObject({
      kind: 'basic',
      username: 'ada',
      password: 'p:ss wörd ✓',
    });
    expect(
      describeAuthorization([row('Authorization', basicValue('', 'only-password') as string)]),
    ).toMatchObject({ kind: 'basic', username: '', password: 'only-password' });
  });

  it('recognises Basic with a variable, and treats unreadable Basic as a custom value', () => {
    expect(describeAuthorization([row('Authorization', 'Basic {{creds}}')])).toMatchObject({
      kind: 'basicVariable',
      reference: '{{creds}}',
    });
    expect(describeAuthorization([row('Authorization', 'Basic !!!not-base64')]).kind).toBe('other');
    expect(describeAuthorization([row('Authorization', 'Basic bm9jb2xvbg==')]).kind).toBe('other');
  });

  it('never claims to know a stored credential: its type and text stay hidden', () => {
    expect(describeAuthorization([row('Authorization', SECRET_MASK, { secretId: 's1' })])).toEqual({
      kind: 'stored',
      index: 0,
      enabled: true,
    });
    expect(describeAuthorization([row('Authorization', SECRET_MASK)]).kind).toBe('stored');
  });

  it('reports a switched-off header as such', () => {
    expect(
      describeAuthorization([row('Authorization', 'Bearer x', { enabled: false })]),
    ).toMatchObject({ kind: 'bearer', enabled: false });
  });
});

describe('basicValue', () => {
  it('builds the standard header value', () => {
    expect(basicValue('Aladdin', 'open sesame')).toBe('Basic QWxhZGRpbjpvcGVuIHNlc2FtZQ==');
  });

  it('refuses a username with a colon', () => {
    expect(basicValue('a:b', 'x')).toBeNull();
  });
});

describe('withAuthorization', () => {
  const headers = [row('Accept', 'a'), row('Authorization', 'Bearer old'), row('X-Other', 'b')];

  it('replaces the header in place and leaves the other rows alone', () => {
    const out = withAuthorization(headers, 'Bearer new');
    expect(out.map((r) => r.key)).toEqual(['Accept', 'Authorization', 'X-Other']);
    expect(out[1]).toEqual({ key: 'Authorization', value: 'Bearer new', enabled: true });
    expect(out[0]).toBe(headers[0]);
    expect(out[2]).toBe(headers[2]);
  });

  it('appends when there is none, removes on null, and does not change its input', () => {
    expect(withAuthorization([row('Accept', 'a')], 'Bearer x').map((r) => r.key)).toEqual([
      'Accept',
      'Authorization',
    ]);
    expect(withAuthorization(headers, null).map((r) => r.key)).toEqual(['Accept', 'X-Other']);
    expect(withAuthorization([row('Accept', 'a')], null)).toHaveLength(1);
    expect(headers).toHaveLength(3);
  });

  it('switches a disabled header back on and lets go of a stored credential', () => {
    const stored = [row('Authorization', SECRET_MASK, { secretId: 's1', enabled: false })];
    const out = withAuthorization(stored, 'Bearer fresh');
    expect(out[0]).toEqual({ key: 'Authorization', value: 'Bearer fresh', enabled: true });
    expect(out[0]).not.toHaveProperty('secretId');
  });
});

describe('API key rules', () => {
  it('knows which headers the server encrypts', () => {
    for (const name of [
      'Authorization',
      'X-API-Key',
      'x-auth-token',
      'X-Access-Token',
      'Cookie',
      'Proxy-Authorization',
    ]) {
      expect(isEncryptedHeaderName(name)).toBe(true);
    }
    expect(isEncryptedHeaderName('X-Custom-Key')).toBe(false);
    expect(isEncryptedHeaderName('Accept')).toBe(false);
  });

  it('accepts a typed key only in a header the server protects', () => {
    expect(apiKeyProblems('header', 'X-API-Key', 'abc123')).toEqual({});
    expect(apiKeyProblems('header', 'X-Custom-Key', 'abc123').value).toMatch(
      /Use a \{\{variable\}\}/,
    );
    expect(apiKeyProblems('header', 'X-Custom-Key', '{{apiKey}}')).toEqual({});
  });

  it('never accepts a typed key in a query parameter', () => {
    expect(apiKeyProblems('query', 'api_key', 'abc123').value).toMatch(/refused by the server/);
    expect(apiKeyProblems('query', 'foo', 'abc123').value).toBeDefined();
    expect(apiKeyProblems('query', 'api_key', '{{apiKey}}')).toEqual({});
  });

  it('checks names and empty values', () => {
    expect(apiKeyProblems('header', '', 'x').name).toBeDefined();
    expect(apiKeyProblems('header', 'Bad Name', '{{k}}').name).toBeDefined();
    expect(apiKeyProblems('query', 'a&b', '{{k}}').name).toBeDefined();
    expect(apiKeyProblems('header', 'X-API-Key', '   ').value).toBe('Enter a value.');
  });

  it('adds a trimmed, enabled row without touching the others', () => {
    const rows = [row('a', '1')];
    expect(withRow(rows, ' X-API-Key ', '{{k}}')).toEqual([
      row('a', '1'),
      { key: 'X-API-Key', value: '{{k}}', enabled: true },
    ]);
    expect(rows).toHaveLength(1);
  });
});

describe('small checks', () => {
  it('recognises a variable reference and an insecure address', () => {
    expect(isVariableReference('{{token}}')).toBe(true);
    expect(isVariableReference(' {{ my.token-1 }} ')).toBe(true);
    expect(isVariableReference('Bearer {{token}}')).toBe(false);
    expect(isVariableReference('abc')).toBe(false);
    expect(sendsOverHttp('http://api.example.test')).toBe(true);
    expect(sendsOverHttp('  HTTP://x')).toBe(true);
    expect(sendsOverHttp('https://api.example.test')).toBe(false);
    expect(sendsOverHttp('{{baseUrl}}/users')).toBe(false);
  });
});
