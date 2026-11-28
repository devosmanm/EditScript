**File:** `secrets-management.md`
**Document type:** How credentials are protected, configured, migrated and used
**Status:** Implemented and tested locally (2026-11-27)

# 1. What this protects

Credentials typed into **sensitive request headers** (`Authorization`, `Proxy-Authorization`, `Cookie`, `X-API-Key`, `X-Auth-Token`, `X-Access-Token`) are encrypted before they are saved. The database never holds them as readable text, and the API never returns them.

The same service also protects **environment secrets** (Phase 6) under a separate purpose, `environment-variable`.

Not protected by this: request bodies, URLs and query parameters. Credentials typed into a URL or a sensitive query parameter are refused at save time (put the credential in a header, or use a `{{variable}}`). A value that is only a `{{variable}}` reference is not a secret and is stored as written.

# 2. How it works

| Step | What happens |
| --- | --- |
| Save | A typed credential is encrypted with **AES-256-GCM** using a fresh random 96-bit IV. The stored header row has an empty `value` and a `secret` object holding an id and the **envelope**: format version, key version, IV, ciphertext and authentication tag. |
| Read | The API returns `••••••••` (always the same length) and the secret's `secretId`. Plaintext never leaves the server. A stored copy that is still plain text from before encryption existed is masked too. |
| Send | The credential is decrypted in memory, **after** a concurrency slot is secured and only for the request being sent, and passed to the HTTP client. It is not logged, stored or returned. |
| Duplicate | Encrypted values are copied as stored, never decrypted. |

Design points:

- **Authenticated encryption.** Any change to the ciphertext, IV, tag or key version makes decryption fail; nothing is silently misread.
- **Purpose binding.** The purpose (`request-header` or `environment-variable`) is authenticated with the ciphertext, so a value cannot be moved into another kind of place and decrypted there.
- **Key version stored with every secret**, so older secrets stay readable after a rotation.
- **The key is configuration, not data.** It lives in the server's environment, never in the database, the repository or logs.
- **Generic failures.** An unreadable secret says only "could not be read", with a code for the operator. It never says why, and never includes data.

# 3. Configuration

| Setting | Meaning |
| --- | --- |
| `ENCRYPTION_KEY` | **Required.** Base64 text for exactly 32 random bytes. |
| `ENCRYPTION_KEY_VERSION` | The version number of that key (default 1). |
| `ENCRYPTION_OLD_KEYS` | Optional older keys so existing secrets stay readable after a rotation: `1:base64,2:base64`. |

Generate a key:

```
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

**The server refuses to start** if the key is missing, the wrong size, not valid base64, or if versions repeat. The message names the setting and never prints the key. Tests use a throwaway key per run and never your real one.

**Back the key up** (a password manager). If it is lost, the secrets it protected **cannot be recovered**: they would have to be typed again. Use a different key for each environment.

Your local `server/.env` received a newly generated key on 2026-11-27. Nothing was encrypted with any earlier key (no key existed).

# 4. What the API does (contract for the UI)

Header rows in a request configuration look like:

```
{ "key": "Authorization", "value": "••••••••", "enabled": true, "secretId": "<uuid>" }
```

| The user… | The client sends | The server does |
| --- | --- | --- |
| leaves the field alone | the row exactly as received (mask + `secretId`) | keeps the stored secret |
| types a new value | the new text (the `secretId` may stay) | encrypts the new value; the old one is discarded |
| deletes the row | no row | the secret is deleted |
| reorders, renames or switches off the row | the same mask + `secretId` | keeps the secret; it follows the **id**, never the position |
| types a `{{variable}}` | the text | stores it readable; the secret is discarded |

Rules the server enforces (HTTP 422, with the field named and the stored data left unchanged):

- The mask without a `secretId` is refused. It cannot be traced to anything, and it must never be stored as if it were a value.
- A `secretId` is honoured only if it exists in **this request's own stored headers**. An id from another request, another user, or nowhere is refused.
- On a new request there is nothing to keep, so a mask is refused.

A request that still holds a plain-text credential from before encryption shows the mask **with no `secretId`**. Saving that header back unchanged is refused (so the real value is never overwritten by the mask). Run the migration (section 5), or type the value again.

**Sending.** `POST /api/v1/workspaces/:workspaceId/executions` accepts `{ "requestId": "<uuid>" }` (send the saved version), or `{ "request": { … }, "requestId": "<uuid>" }` (send what is in the editor). In the second form, masked rows are filled from the stored secrets of the named saved request. Without a `requestId`, a masked row cannot be sent.

The UI should show a stored secret as a password-style field with a "stored securely" hint and a Replace action, and must not treat the mask as text the user wrote.

# 5. Moving existing plain-text credentials

Before encryption existed, a typed `Cookie` header was stored as written. To encrypt anything still in that state:

```
npm run secrets:migrate -w server             # report only: shows what WOULD change
npm run secrets:migrate -w server -- --apply  # converts
```

Safety rules built in:

- It **reports by default** and writes nothing without `--apply`.
- It prints request ids and header **names**, never values.
- Every value is encrypted, decrypted again and compared with the original **before** it is written, and read back and compared **after**. If the check after writing fails, the original is restored.
- A request edited while the migration runs is **left alone** (run it again).
- Rows it does not recognise, and values already encrypted, are never touched.
- It is safe to run repeatedly.

State on 2026-11-27: a report-only run against the development database found **0 saved requests** and nothing to convert.

# 6. Redaction (logs, history, exports)

- **Logs.** The application does not log request configurations, headers or bodies. The access log keeps only id, method, path and status. The logger also masks any `config.headers[*].value`, stored secret or key that might be logged by mistake.
- **History** (Phase 5) stores no headers, bodies or query strings at all, and keeps the URL as origin and path only (`urlForHistory`). **Exports** do not exist yet. `server/src/shared/redaction.ts` is the tool for them: `redactHeaders` and `redactHeaderObject` hide credential header values (request and response, including `Set-Cookie`), and `redactUrl` removes URL credentials and sensitive query values. Any future export must use them. An export must never include a secret envelope or key.
- **Errors** never contain header values or any secret text.

# 7. What this does and does not defend against

| Situation | Result |
| --- | --- |
| A copy of the database leaks | Secrets stay encrypted; without the key they are unreadable |
| The Supabase dashboard or a backup is viewed | Same |
| Someone reads the API response or the saved JSON | Only the mask appears |
| Someone alters a stored secret | Decryption fails; nothing wrong is sent |
| The server itself is compromised | **Not defended.** The key and decrypted values are in memory |
| Someone has both the database and the key | **Not defended** |
| A user types a credential into the request body | **Not detected** and not encrypted |

# 8. Not done yet

- **Key rotation of stored data.** The service can re-encrypt (`needsRotation`, `rotate`) and the settings support new and old keys, but there is no command that re-encrypts everything saved under an old key. Until there is, keep old keys in `ENCRYPTION_OLD_KEYS`.
- **Environment secrets** (Phase 6) reuse this service (see section 9). Key rotation of stored values is not automated for headers or variables.
- **UI** for stored secrets: built in Phase 5 (hidden read-only field, "Stored securely", Replace). A credential typed into a header value is visible as text until it is saved.
- **Secrets inside request bodies** are not encrypted.

# 9. Environment variables (Phase 6)

A variable is **plain** (stored and shown as text) or **secret**. A secret is encrypted exactly like a header credential, with the purpose `environment-variable`; its readable column is always empty and the database refuses a secret without an envelope or a plain variable with one.

API shape (`/api/v1/workspaces/:workspaceId/environments`): a variable is `{ id, key, value, isSecret }`. For a secret, `value` is always `••••••••`. When saving:

| The user… | The client sends | The server does |
| --- | --- | --- |
| leaves a secret alone | `{ id, key, value: "••••••••", isSecret: true }` | keeps the stored secret |
| types a new value | the new text (the `id` may stay) | encrypts it; the old one is discarded |
| leaves a variable out | nothing | deletes it (the list replaces the old one) |

Refused with HTTP 422: the mask without the id of a stored secret **of this environment**; the mask on a plain variable; a stored secret switched to a visible one (that would reveal it); an id from another environment or user.

**Sending.** Secrets are decrypted in `resolveEnvironmentVariables`, the only place, after an execution slot is held, and only held in memory for that call. They are never returned, never logged, and history keeps a secret in the URL as its `{{name}}`. If a secret cannot be read (for example damaged data), the send fails with the variable's name and nothing is sent.

# 10. Authentication helper credentials (FR-07)

A request can carry one structured `auth` setting in its configuration: `none`, `bearer` (`token`), `basic` (`username`, `password`) or `apiKey` (`in`: `header` or `query`, `name`, `value`). The credential parts (token, password, API key value) are protected exactly like header credentials, with the purpose `request-auth`:

```
{ "type": "bearer", "token": { "value": "••••••••", "secretId": "<uuid>" } }
```

| The user… | The client sends | The server does |
| --- | --- | --- |
| leaves the credential alone | the same mask and `secretId` | keeps the stored secret |
| types a new value | the new text (the `secretId` may stay) | encrypts it; the old one is discarded |
| switches auth off | no `auth`, or `{ "type": "none" }` | removes the setting and its secret |
| types a `{{variable}}` | the text | stores it readable; it is not a secret |

Refused with HTTP 422, with the field named and nothing changed: the mask without a `secretId`; an id that is not in **this request's own** stored auth (another request, another user); Bearer or Basic next to an enabled `Authorization` header; an API key header or parameter that is also a header or parameter row; an API key header name that is not a valid header name; a Basic username with a colon.

**Sending.** The server turns the setting into a header or a query parameter in `prepareRequest`, after variables are filled in (so a token can come from an environment secret). A masked credential in an editor send is filled in from the saved request named by `requestId`; without one it is refused. Credentials are decrypted in memory for that one call and are never logged, recorded in history (a query key is not part of a recorded URL) or returned.

**HTTPS only.** Credentials from the auth setting are sent only over `https://`, except to this machine (`localhost`, `127.x.x.x`, `::1`; in production those are blocked by the destination rules anyway). A header typed by hand is not covered by this rule.

**Redirects.** The headers the setting adds are passed to the HTTP client as `credentialHeaders` and are dropped when a redirect leaves the origin, like `Authorization`. This matters for an API key header with a custom name, which the built-in list of credential names does not know (before this change such a header was forwarded to the redirect target).
