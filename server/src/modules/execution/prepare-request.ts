import { AppError, type FieldError } from '../../shared/errors/app-error.js';
import {
  DEFAULT_TIMEOUT_MS,
  MAX_REQUEST_BODY_BYTES,
  MAX_TIMEOUT_MS,
  MAX_URL_LENGTH,
} from '../../shared/limits.js';
import { VARIABLE_PLACEHOLDER, type ResolvedVariables } from '../../shared/variables.js';
import type { RequestConfig } from '../requests/index.js';

export type PreparedRequest = {
  method: string;
  url: string;
  headers: Record<string, string | string[]>;
  body: Buffer | null;
  timeoutMs: number;
  /**
   * The URL as it may be recorded: variables filled in EXCEPT secret ones, which stay as their
   * {{name}}. Only this form may reach history or logs, never `url`.
   */
  historyUrl: string;
  /** True when a secret variable is part of the URL template (so even the host is not loggable). */
  secretInUrl: boolean;
};

type PrepareInput = {
  method: string;
  urlTemplate: string;
  config: RequestConfig;
  /** From server configuration. Defaults to the accepted values (30 s default, 60 s maximum). */
  timeouts?: { defaultMs: number; maxMs: number };
  /** The selected environment's variables. Absent when no environment is selected. */
  variables?: ResolvedVariables;
  /** Its name, for messages only. */
  environmentName?: string | null;
};

// Headers the engine controls itself. Letting a user set them would break framing, connection
// handling or decompression limits, or let one request pretend to be another.
const TRANSPORT_HEADERS = new Set([
  'host',
  'content-length',
  'connection',
  'keep-alive',
  'proxy-connection',
  'proxy-authorization',
  'transfer-encoding',
  'te',
  'trailer',
  'upgrade',
  'expect',
  'accept-encoding',
  'content-encoding',
]);

// RFC 9110 "token" characters: what an HTTP header name may contain.
const HEADER_NAME = /^[!#$%&'*+.^_`|~0-9A-Za-z-]+$/;
// Anything that could end a header line or smuggle another one (tab is allowed).
// eslint-disable-next-line no-control-regex
const CONTROL_CHARACTERS = /[\u0000-\u0008\u000a-\u001f\u007f]/;

const BODYLESS_METHODS = new Set(['GET', 'HEAD']);

/**
 * Fills in {{name}} placeholders in one pass. A value that itself contains {{...}} is NOT filled
 * in again, so a variable cannot pull in another one. Unknown names are kept as written and
 * reported through `onUnresolved`.
 */
function fillIn(
  text: string,
  variables: ResolvedVariables,
  onUnresolved: (name: string) => void,
  keepSecretsAsNames = false,
): string {
  return text.replace(VARIABLE_PLACEHOLDER, (placeholder, inner: string) => {
    const name = inner.trim();
    const found = variables.get(name);
    if (!found) {
      onUnresolved(name === '' ? '(empty)' : name);
      return placeholder;
    }
    return keepSecretsAsNames && found.secret ? `{{${name}}}` : found.value;
  });
}

/**
 * Builds the exact outbound request from what the editor holds. Throws one 422 listing every
 * problem, each tied to the field the user can fix. It decides nothing about WHERE the request
 * may go: that is the HTTP client's job, and there is exactly one implementation of it.
 */
export function prepareRequest(input: PrepareInput): PreparedRequest {
  const problems: FieldError[] = [];
  const problem = (field: string, message: string) => problems.push({ field, message });
  const { config } = input;

  // ---- Variables: every {{name}} is filled in from the selected environment ---------------
  // Only rows that will be sent are looked at. Header NAMES are never filled in.
  const variables: ResolvedVariables = input.variables ?? new Map();
  const unresolved = new Set<string>();
  const fill = (text: string) => fillIn(text, variables, (name) => unresolved.add(name));

  const urlText = fill(input.urlTemplate);
  const queryParams = config.queryParams.map((row) =>
    row.enabled ? { ...row, key: fill(row.key), value: fill(row.value) } : row,
  );
  const headerRows = config.headers.map((row) =>
    row.enabled ? { ...row, value: fill(row.value) } : row,
  );
  const bodySpec: RequestConfig['body'] =
    config.body.type === 'json' || config.body.type === 'text'
      ? { ...config.body, content: fill(config.body.content) }
      : config.body.type === 'form'
        ? {
            type: 'form',
            fields: config.body.fields.map((row) =>
              row.enabled ? { ...row, key: fill(row.key), value: fill(row.value) } : row,
            ),
          }
        : config.body;

  if (unresolved.size > 0) {
    const names = [...unresolved].join(', ');
    throw new AppError(422, 'VALIDATION_ERROR', 'The request cannot be sent as configured.', [
      {
        field: 'urlTemplate',
        message: input.environmentName
          ? `These variables are not defined in the environment "${input.environmentName}": ${names}.`
          : `These variables need an environment: ${names}. Choose an environment, or replace them with real values.`,
      },
    ]);
  }

  // What may be recorded: secret variables stay as {{name}} (see PreparedRequest.historyUrl).
  const historyUrl = fillIn(input.urlTemplate.trim(), variables, () => undefined, true);
  const secretInUrl = [...input.urlTemplate.matchAll(VARIABLE_PLACEHOLDER)].some(
    (match) => variables.get((match[1] ?? '').trim())?.secret === true,
  );

  // ---- URL ---------------------------------------------------------------------------------
  const rawUrl = urlText.trim();
  let url: URL | null = null;
  if (rawUrl === '') {
    problem('urlTemplate', 'Enter a URL to send the request to.');
  } else if (rawUrl.length > MAX_URL_LENGTH) {
    problem('urlTemplate', `The URL is too long (maximum ${MAX_URL_LENGTH} characters).`);
  } else {
    try {
      url = new URL(rawUrl);
    } catch {
      problem('urlTemplate', 'The URL is not valid. Start it with http:// or https://.');
    }
  }
  if (url && (url.username !== '' || url.password !== '')) {
    problem(
      'urlTemplate',
      'Credentials in the URL are not allowed. Send them in an Authorization header instead.',
    );
    url = null;
  }

  // ---- Query parameters ---------------------------------------------------------------------
  if (url) {
    for (const row of queryParams) {
      if (row.enabled && row.key.trim() !== '') url.searchParams.append(row.key, row.value);
    }
  }

  // ---- Headers ------------------------------------------------------------------------------
  const headers: Record<string, string | string[]> = {};
  const seen = new Map<string, string>(); // lower-case name -> the name as first written
  headerRows.forEach((row, index) => {
    if (!row.enabled || row.key.trim() === '') return;
    const name = row.key.trim();
    const path = `config.headers.${index}`;

    // "__proto__" is a valid token but would act on the headers object itself, not as a header.
    if (!HEADER_NAME.test(name) || name === '__proto__') {
      problem(`${path}.key`, 'This is not a valid header name.');
      return;
    }
    if (TRANSPORT_HEADERS.has(name.toLowerCase())) {
      problem(`${path}.key`, `The ${name} header is set automatically and cannot be changed.`);
      return;
    }
    if (CONTROL_CHARACTERS.test(row.value)) {
      problem(`${path}.value`, 'Header values cannot contain line breaks or control characters.');
      return;
    }

    const firstSpelling = seen.get(name.toLowerCase());
    if (firstSpelling === undefined) {
      seen.set(name.toLowerCase(), name);
      headers[name] = row.value;
    } else {
      const existing = headers[firstSpelling] as string | string[];
      headers[firstSpelling] = Array.isArray(existing)
        ? [...existing, row.value]
        : [existing, row.value];
    }
  });

  // ---- Body ---------------------------------------------------------------------------------
  let body: Buffer | null = null;
  let defaultContentType: string | null = null;
  const spec = bodySpec;
  if (spec.type === 'json' || spec.type === 'text') {
    if (spec.content !== '') {
      body = Buffer.from(spec.content, 'utf8');
      defaultContentType = spec.type === 'json' ? 'application/json' : 'text/plain; charset=utf-8';
    }
  } else if (spec.type === 'form') {
    const form = new URLSearchParams();
    for (const row of spec.fields) {
      if (row.enabled && row.key.trim() !== '') form.append(row.key, row.value);
    }
    if (form.size > 0) {
      body = Buffer.from(form.toString(), 'utf8');
      defaultContentType = 'application/x-www-form-urlencoded';
    }
  }

  const method = input.method.toUpperCase();
  if (body && BODYLESS_METHODS.has(method)) {
    problem(
      'config.body',
      `A ${method} request cannot have a body. Set the body type to None or choose another method.`,
    );
    body = null;
  }
  if (body && body.length > MAX_REQUEST_BODY_BYTES) {
    problem('config.body', 'The body is larger than the 5 MB limit.');
    body = null;
  }
  if (body && defaultContentType && !seen.has('content-type')) {
    headers['Content-Type'] = defaultContentType;
  }

  // ---- Timeout ------------------------------------------------------------------------------
  const timeouts = input.timeouts ?? { defaultMs: DEFAULT_TIMEOUT_MS, maxMs: MAX_TIMEOUT_MS };
  const timeoutMs = Math.min(config.timeoutMs ?? timeouts.defaultMs, timeouts.maxMs);

  if (problems.length > 0 || !url) {
    throw new AppError(
      422,
      'VALIDATION_ERROR',
      'The request cannot be sent as configured.',
      problems,
    );
  }
  return { method, url: url.href, headers, body, timeoutMs, historyUrl, secretInUrl };
}
