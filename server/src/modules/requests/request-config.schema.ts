import { z } from 'zod';
import {
  isLiteralSecretValue,
  isSensitiveHeaderName,
  isSensitiveQueryName,
} from './sensitive-values.js';

const SECRET_HINT = 'Use a variable such as {{apiToken}} instead of typing the secret value here.';

const keyValueSchema = z.strictObject({
  key: z.string().max(200),
  value: z.string().max(4096),
  enabled: z.boolean(),
});

// Only body types that are implemented are accepted. Multipart comes later.
const bodySchema = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('none') }),
  z.strictObject({ type: z.literal('json'), content: z.string().max(100_000) }),
  z.strictObject({ type: z.literal('text'), content: z.string().max(100_000) }),
  z.strictObject({ type: z.literal('form'), fields: z.array(keyValueSchema).max(100) }),
]);

/**
 * strictObject: any extra field, for example an `auth` block holding a token, is rejected rather
 * than silently stored. Authentication helpers arrive later, together with encrypted secrets.
 */
export const requestConfigSchema = z
  .strictObject({
    queryParams: z.array(keyValueSchema).max(100).default([]),
    headers: z.array(keyValueSchema).max(100).default([]),
    body: bodySchema.default({ type: 'none' }),
    timeoutMs: z.number().int().min(100).max(60_000).optional(),
  })
  .superRefine((config, ctx) => {
    config.headers.forEach((header, index) => {
      if (isSensitiveHeaderName(header.key) && isLiteralSecretValue(header.value)) {
        ctx.addIssue({ code: 'custom', path: ['headers', index, 'value'], message: SECRET_HINT });
      }
    });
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

export { SECRET_HINT };
