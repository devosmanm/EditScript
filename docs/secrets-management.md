**File:** `secrets-management.md`
**Document type:** How credentials are protected, configured, migrated and used
**Status:** Implemented and tested locally (2026-11-27)

# 1. What this protects

Credentials typed into **sensitive request headers** (`Authorization`, `Proxy-Authorization`, `Cookie`, `X-API-Key`, `X-Auth-Token`, `X-Access-Token`) are encrypted before they are saved. The database never holds them as readable text, and the API never returns them.

The same service is ready for **environment secrets** (Phase 6): it already has a separate purpose, `environment-variable`.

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
- **Environment secrets** (Phase 6) reuse this service but are not built.
- **UI** for stored secrets: built in Phase 5 (hidden read-only field, "Stored securely", Replace). A credential typed into a header value is visible as text until it is saved.
- **Secrets inside request bodies** are not encrypted.
