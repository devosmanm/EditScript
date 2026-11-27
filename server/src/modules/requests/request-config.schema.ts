import { z } from 'zod';
import { secretEnvelopeSchema } from '../../infrastructure/crypto/secrets.js';
import {
  MAX_HEADERS,
  MAX_QUERY_PARAMS,
  MAX_REQUEST_BODY_BYTES,
  MAX_TIMEOUT_MS,
} from '../../shared/limits.js';
import { isLiteralSecretValue, isSensitiveQueryName } from './sensitive-values.js';

const SECRET_HINT = 'Use a variable such as {{apiToken}} instead of typing the secret value here.';

const keyValueSchema = z.strictObject({
  key: z.string().max(200),
  value: z.string().max(4096),
  enabled: z.boolean(),
});

// Only body types that are implemented are accepted. Multipart comes later.
const bodySchema = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('none') }),
  z.strictObject({ type: z.literal('json'), content: z.string().max(MAX_REQUEST_BODY_BYTES) }),
  z.strictObject({ type: z.literal('text'), content: z.string().max(MAX_REQUEST_BODY_BYTES) }),
  z.strictObject({
    type: z.literal('form'),
    fields: z.array(keyValueSchema).max(MAX_QUERY_PARAMS),
  }),
]);

// ---- What the API accepts and returns (never holds a plaintext stored secret) ---------------

/**
 * A header row as the API sees it. For a secret that is already stored, the API returns the mask
 * as `value` plus the `secretId`. Sending that pair back unchanged means "keep the stored secret".
 */
const headerRowSchema = z.strictObject({
  key: z.string().max(200),
  value: z.string().max(4096),
  enabled: z.boolean(),
  secretId: z.uuid().optional(),
});

/**
 * The shape of a request's configuration, with no storage rules. Used for sending a request.
 * strictObject: any extra field, for example an `auth` block, is rejected rather than ignored.
 */
export const requestConfigShapeSchema = z.strictObject({
  queryParams: z.array(keyValueSchema).max(MAX_QUERY_PARAMS).default([]),
  headers: z.array(headerRowSchema).max(MAX_HEADERS).default([]),
  body: bodySchema.default({ type: 'none' }),
  timeoutMs: z.number().int().min(100).max(MAX_TIMEOUT_MS).optional(),
});

/**
 * The same shape plus the rule for what may be SAVED in a URL-like place: no plaintext credentials
 * in sensitive query parameters (use a header or a {{variable}}). Credentials in sensitive HEADERS
 * are allowed and are encrypted before they are stored. Sending a request is not saving it, so
 * execution uses the shape schema above.
 */
export const requestConfigSchema = requestConfigShapeSchema.superRefine((config, ctx) => {
  config.queryParams.forEach((param, index) => {
    if (isSensitiveQueryName(param.key) && isLiteralSecretValue(param.value)) {
      ctx.addIssue({
        code: 'custom',
        path: ['queryParams', index, 'value'],
        message: SECRET_HINT,
      });
    }
  });
});

export type RequestConfig = z.infer<typeof requestConfigSchema>;

export const DEFAULT_REQUEST_CONFIG: RequestConfig = {
  queryParams: [],
  headers: [],
  body: { type: 'none' },
};

// ---- What is stored in the database ---------------------------------------------------------

/** An encrypted value and the id that lets a later save refer to it. */
const storedSecretSchema = z.strictObject({
  id: z.uuid(),
  envelope: secretEnvelopeSchema,
});
export type StoredSecret = z.infer<typeof storedSecretSchema>;

/** A stored header row: a protected value has an empty `value` and carries `secret` instead. */
const storedHeaderRowSchema = z.strictObject({
  key: z.string().max(200),
  value: z.string().max(4096),
  enabled: z.boolean(),
  secret: storedSecretSchema.optional(),
});
export type StoredHeaderRow = z.infer<typeof storedHeaderRowSchema>;

export const storedConfigSchema = z.strictObject({
  queryParams: z.array(keyValueSchema).max(MAX_QUERY_PARAMS).default([]),
  headers: z.array(storedHeaderRowSchema).max(MAX_HEADERS).default([]),
  body: bodySchema.default({ type: 'none' }),
  timeoutMs: z.number().int().min(100).max(MAX_TIMEOUT_MS).optional(),
});
export type StoredConfig = z.infer<typeof storedConfigSchema>;

export { SECRET_HINT };
