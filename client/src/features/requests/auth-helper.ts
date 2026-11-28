import { SECRET_MASK, type KeyValueRow } from './types';

// The Auth tab is a helper over the request's ordinary header and parameter rows. The request
// has no "auth" field (the server rejects unknown fields), so everything here reads and writes
// rows. See docs/design.md section 23.

const AUTHORIZATION = 'authorization';

/**
 * Request headers whose typed values the server stores encrypted and returns masked. This repeats
 * the list in the server's shared/sensitive-names.ts and must be kept in step with it. It only
 * steers what the Auth tab writes; the real protection is the server's.
 */
const ENCRYPTED_HEADERS = new Set([
  'authorization',
  'proxy-authorization',
  'cookie',
  'x-api-key',
  'x-auth-token',
  'x-access-token',
]);

export const isEncryptedHeaderName = (name: string) =>
  ENCRYPTED_HEADERS.has(name.trim().toLowerCase());

const VARIABLE_REFERENCE = /^\{\{\s*[A-Za-z_][\w.-]*\s*\}\}$/;

/** True for text that is only a `{{variable}}` reference, which is not a secret itself. */
export const isVariableReference = (text: string) => VARIABLE_REFERENCE.test(text.trim());

/** True when the address would send credentials in the clear. */
export const sendsOverHttp = (urlTemplate: string) => /^\s*http:\/\//i.test(urlTemplate);

// ---- Base64 for Basic authentication (UTF-8 safe) ----

function toBase64(text: string): string {
  let binary = '';
  new TextEncoder().encode(text).forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary);
}

function fromBase64(encoded: string): string | null {
  try {
    const binary = atob(encoded.trim());
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    return null;
  }
}

/** `Basic <base64(username:password)>`, or null when the username holds a colon (not allowed). */
export function basicValue(username: string, password: string): string | null {
  if (username.includes(':')) return null;
  return `Basic ${toBase64(`${username}:${password}`)}`;
}

// ---- What the Authorization header currently holds ----

export type AuthState =
  | { kind: 'none' }
  /** A credential the server holds. Its text is never in the browser, so its type is unknown. */
  | { kind: 'stored'; index: number; enabled: boolean }
  | { kind: 'bearer'; index: number; enabled: boolean; token: string }
  | { kind: 'basic'; index: number; enabled: boolean; username: string; password: string }
  | { kind: 'basicVariable'; index: number; enabled: boolean; reference: string }
  | { kind: 'other'; index: number; enabled: boolean };

export function describeAuthorization(headers: readonly KeyValueRow[]): AuthState {
  const index = headers.findIndex((row) => row.key.trim().toLowerCase() === AUTHORIZATION);
  const row = headers[index];
  if (index < 0 || !row) return { kind: 'none' };
  const enabled = row.enabled;

  if (row.secretId !== undefined || row.value === SECRET_MASK) {
    return { kind: 'stored', index, enabled };
  }
  const bearer = /^Bearer\s+(.*)$/is.exec(row.value.trim());
  if (bearer) return { kind: 'bearer', index, enabled, token: bearer[1] ?? '' };

  const basic = /^Basic\s+(.*)$/is.exec(row.value.trim());
  if (basic) {
    const rest = (basic[1] ?? '').trim();
    if (isVariableReference(rest))
      return { kind: 'basicVariable', index, enabled, reference: rest };
    const decoded = fromBase64(rest);
    const colon = decoded?.indexOf(':') ?? -1;
    if (decoded !== null && colon >= 0) {
      return {
        kind: 'basic',
        index,
        enabled,
        username: decoded.slice(0, colon),
        password: decoded.slice(colon + 1),
      };
    }
  }
  return { kind: 'other', index, enabled };
}

/**
 * The header rows with the Authorization header set to `value` (kept in the same place, switched
 * on, and never carrying a stored credential's id), or removed when `value` is null.
 * All other rows are left exactly as they were.
 */
export function withAuthorization(
  headers: readonly KeyValueRow[],
  value: string | null,
): KeyValueRow[] {
  const index = headers.findIndex((row) => row.key.trim().toLowerCase() === AUTHORIZATION);
  if (value === null) return index < 0 ? [...headers] : headers.filter((_, i) => i !== index);
  const row: KeyValueRow = { key: 'Authorization', value, enabled: true };
  if (index < 0) return [...headers, row];
  return headers.map((existing, i) => (i === index ? row : existing));
}

// ---- API key rows ----

const HEADER_NAME = /^[!#$%&'*+.^_`|~0-9A-Za-z-]+$/;
const PARAMETER_NAME = /^[A-Za-z0-9_.\-[\]]+$/;

export type ApiKeyProblems = { name?: string; value?: string };

/**
 * Checks an API key before a row is added. The server encrypts a typed key only in the headers
 * listed above and refuses a typed key in a sensitive query parameter, so the helper accepts a
 * literal key only where the server protects it. Anywhere else the key must be a `{{variable}}`.
 */
export function apiKeyProblems(
  where: 'header' | 'query',
  name: string,
  value: string,
): ApiKeyProblems {
  const problems: ApiKeyProblems = {};
  const trimmed = name.trim();
  if (trimmed === '') problems.name = 'Enter a name.';
  else if (where === 'header' && !HEADER_NAME.test(trimmed)) {
    problems.name =
      "A header name can only use letters, digits and these symbols: ! # $ % & ' * + . ^ _ ` | ~ -";
  } else if (where === 'query' && !PARAMETER_NAME.test(trimmed)) {
    problems.name = 'A parameter name can only use letters, digits and . _ - [ ]';
  }

  if (value.trim() === '') problems.value = 'Enter a value.';
  else if (!isVariableReference(value)) {
    if (where === 'query') {
      problems.value =
        'Use a {{variable}} here. A key typed into a URL is refused by the server, because URLs are shown and logged in many places.';
    } else if (!isEncryptedHeaderName(trimmed)) {
      problems.value =
        'Use a {{variable}} here. The server only stores a typed key encrypted in the Authorization, Proxy-Authorization, Cookie, X-API-Key, X-Auth-Token and X-Access-Token headers.';
    }
  }
  return problems;
}

/** A new enabled row appended to the list. */
export const withRow = (
  rows: readonly KeyValueRow[],
  key: string,
  value: string,
): KeyValueRow[] => [...rows, { key: key.trim(), value, enabled: true }];
