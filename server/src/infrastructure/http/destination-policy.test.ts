import { describe, expect, it } from 'vitest';
import { checkDestination, sanitizeUrl, STRICT_POLICY } from './destination-policy.js';
import { TransportFailure, type TransportErrorCode } from './transport-errors.js';

function codeFor(raw: string): TransportErrorCode | null {
  try {
    checkDestination(raw, STRICT_POLICY);
    return null;
  } catch (error) {
    return error instanceof TransportFailure ? error.code : ('UNEXPECTED' as TransportErrorCode);
  }
}

describe('checkDestination: allowed', () => {
  it.each([
    'https://api.example.com/users?page=2',
    'http://example.org',
    'https://example.com:8443/x',
    'http://93.184.216.34/',
    'https://[2606:4700:4700::1111]/',
    'https://API.EXAMPLE.COM./path', // case and trailing dot
  ])('allows %s', (url) => {
    expect(codeFor(url)).toBeNull();
  });
});

describe('checkDestination: private and local destinations', () => {
  it.each([
    'http://127.0.0.1/',
    'http://127.0.0.1:3001/api/v1/health/live',
    'http://localhost/',
    'http://LOCALHOST:8080/',
    'http://localhost./', // trailing dot
    'http://app.localhost/',
    'http://10.0.0.5/',
    'http://192.168.1.1/',
    'http://172.16.0.1/',
    'http://169.254.169.254/latest/meta-data/',
    'http://100.100.100.200/',
    'http://168.63.129.16/',
    'http://metadata.google.internal/computeMetadata/v1/',
    'http://[::1]/',
    'http://[::ffff:127.0.0.1]/',
    'http://[::ffff:7f00:1]/',
    'http://[fd00:ec2::254]/',
    'http://[fe80::1]/',
    'http://0.0.0.0/',
    'http://printer.local/',
    'http://db.internal/',
    'http://router.lan/',
  ])('blocks %s', (url) => {
    expect(codeFor(url)).toBe('BLOCKED_DESTINATION');
  });
});

describe('checkDestination: disguised IPv4 addresses', () => {
  // The URL parser rewrites these to dotted form, and the IP check then blocks them.
  it.each([
    'http://2130706433/', // 127.0.0.1 as one decimal number
    'http://0x7f000001/', // hex
    'http://0x7f.0.0.1/', // mixed hex
    'http://017700000001/', // octal
    'http://0177.0.0.1/', // octal octets
    'http://127.1/', // short form
    'http://127.0.1/',
    'http://0/', // 0.0.0.0
    'http://3232235777/', // 192.168.1.1
    'http://2852039166/', // 169.254.169.254
    'http://0xa9fea9fe/', // 169.254.169.254 in hex
    'http://①②⑦.0.0.1/', // fullwidth / circled digits (normalised by the parser or rejected)
  ])('blocks %s', (url) => {
    expect(codeFor(url)).not.toBeNull();
  });
});

describe('checkDestination: names that are not fully qualified', () => {
  it.each(['http://intranet/', 'http://metadata/', 'http://server01/'])('blocks %s', (url) => {
    expect(codeFor(url)).toBe('BLOCKED_DESTINATION');
  });
});

describe('checkDestination: schemes, credentials and malformed input', () => {
  it.each([
    ['ftp://example.com/file', 'UNSUPPORTED_SCHEME'],
    ['file:///etc/passwd', 'UNSUPPORTED_SCHEME'],
    ['gopher://example.com/', 'UNSUPPORTED_SCHEME'],
    ['javascript:alert(1)', 'UNSUPPORTED_SCHEME'],
    ['data:text/plain,hello', 'UNSUPPORTED_SCHEME'],
    ['ws://example.com/', 'UNSUPPORTED_SCHEME'],
    ['https://user:pass@example.com/', 'INVALID_URL'],
    ['https://user@example.com/', 'INVALID_URL'],
    ['', 'INVALID_URL'],
    ['not a url', 'INVALID_URL'],
    ['//example.com/path', 'INVALID_URL'],
    ['/relative/path', 'INVALID_URL'],
    ['http://', 'INVALID_URL'],
  ])('%j -> %s', (url, expected) => {
    expect(codeFor(url)).toBe(expected);
  });
});

describe('checkDestination: ports', () => {
  it.each([22, 25, 3306, 5432, 6379, 3389, 445])('blocks port %i', (port) => {
    expect(codeFor(`https://example.com:${port}/`)).toBe('BLOCKED_DESTINATION');
  });
  it.each([80, 443, 8080, 8443, 3000, 9000])('allows port %i', (port) => {
    expect(codeFor(`https://example.com:${port}/`)).toBeNull();
  });
  it('rejects port 0 and out-of-range ports', () => {
    expect(codeFor('http://example.com:0/')).not.toBeNull();
    expect(codeFor('http://example.com:65536/')).not.toBeNull();
  });
});

describe('sanitizeUrl', () => {
  it('keeps only origin and path, dropping the query string and fragment', () => {
    const url = new URL('https://api.example.com:8443/v1/users?api_key=SECRET&page=2#frag');
    expect(sanitizeUrl(url)).toBe('https://api.example.com:8443/v1/users');
  });
});
