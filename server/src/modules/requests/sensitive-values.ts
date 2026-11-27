// Saved requests must not hold plaintext credentials until encrypted secret storage exists
// (a later phase). Instead, credentials are written as a variable reference such as
// {{apiToken}}, and the real value lives in an environment secret.
//
// Cookie headers are deliberately NOT checked: users may send manually configured Cookie headers
// (accepted decision, 2026-11-27). Values typed there are stored as written, so prefer a
// {{variable}} for real session cookies.
//
// This is a guardrail for obvious mistakes, not a secret scanner: it checks header names,
// query-parameter names and URL credentials. It cannot find secrets inside a request body.

const SENSITIVE_HEADER_NAMES = new Set([
  'authorization',
  'proxy-authorization',
  'x-api-key',
  'x-auth-token',
  'x-access-token',
]);

const SENSITIVE_QUERY_NAMES = new Set([
  'api_key',
  'apikey',
  'api-key',
  'access_token',
  'token',
  'auth',
  'secret',
  'password',
  'key',
]);

// Allows "{{apiToken}}", "Bearer {{apiToken}}" and "Basic {{basicCredentials}}" and nothing else.
const VARIABLE_REFERENCE = /^\s*(?:(?:bearer|basic|token)\s+)?\{\{\s*[A-Za-z_][\w.-]*\s*\}\}\s*$/i;

const URL_WITH_CREDENTIALS = /^[a-z][a-z0-9+.-]*:\/\/[^/?#]*@/i;

export function isVariableReference(value: string): boolean {
  return VARIABLE_REFERENCE.test(value);
}

export function isSensitiveHeaderName(name: string): boolean {
  return SENSITIVE_HEADER_NAMES.has(name.trim().toLowerCase());
}

export function isSensitiveQueryName(name: string): boolean {
  return SENSITIVE_QUERY_NAMES.has(name.trim().toLowerCase());
}

/** True for a non-empty value that is a literal, not a {{variable}} reference. */
export function isLiteralSecretValue(value: string): boolean {
  return value.trim() !== '' && !isVariableReference(value);
}

function safeDecode(text: string): string {
  try {
    return decodeURIComponent(text.replace(/\+/g, ' '));
  } catch {
    return text;
  }
}

export type UrlProblem = { kind: 'credentials' } | { kind: 'query'; key: string };

/** Finds credentials typed directly into a URL template, or null when the URL is acceptable. */
export function findPlainSecretInUrl(urlTemplate: string): UrlProblem | null {
  if (URL_WITH_CREDENTIALS.test(urlTemplate.trim())) return { kind: 'credentials' };

  // The fragment (after #) is never sent to a server, so a "?" inside it is not a query string.
  const withoutFragment = urlTemplate.split('#')[0] ?? '';
  const queryStart = withoutFragment.indexOf('?');
  if (queryStart === -1) return null;
  const query = withoutFragment.slice(queryStart + 1);

  for (const pair of query.split('&')) {
    const separator = pair.indexOf('=');
    if (separator === -1) continue;
    const key = safeDecode(pair.slice(0, separator));
    const value = safeDecode(pair.slice(separator + 1));
    if (isSensitiveQueryName(key) && isLiteralSecretValue(value)) return { kind: 'query', key };
  }
  return null;
}
