**File:** `threat-model-execution.md`
**Document type:** Security design and release gate for outbound request execution
**Status:** Implemented and tested locally. Hardened on 2026-11-27 (second security review). **Not approved for public exposure to everyone.** A limited free trial for a public demo was added on 2026-12-09 (threats 25 and 26, section 7).
**Last updated:** 2026-12-09

# 1. What is being protected

DevAPI Studio sends HTTP requests on behalf of a signed-in user. That makes the server a "request relay": a user chooses the destination. The risk is that someone uses it to reach things they must not, such as the server's own network, cloud credentials, other users' data, or third parties they want to harm.

**Assets:** the server's internal network and cloud metadata; other users' data and sessions; the database; availability of the server; third-party servers that could be attacked through us; credentials that users type into requests or save (see `secrets-management.md`).

**Actors:** a signed-in user acting maliciously; a signed-in user making an honest mistake; a malicious or compromised destination server; a network attacker between us and the destination.

# 2. Where the code lives

| Piece | File |
| --- | --- |
| Which IP addresses are allowed (the one authoritative rule) | `server/src/infrastructure/http/ip-policy.ts` |
| URL, scheme, host name and port checks | `server/src/infrastructure/http/destination-policy.ts` |
| Port allow list and the always-blocked ports | `server/src/shared/ports.ts` |
| DNS lookups (c-ares, not the shared thread pool) | `server/src/infrastructure/http/dns-resolver.ts` |
| Connecting, DNS pinning, redirects, limits, timeouts | `server/src/infrastructure/http/safe-http-client.ts` |
| Turning an editor request into an outbound call | `server/src/modules/execution/prepare-request.ts` |
| Concurrency, per-process share, rate limit | `server/src/modules/execution/` (`concurrency-limiter.ts`, `instance-share.ts`, `execution.routes.ts`) |
| Credentials: encrypt, mask, decrypt before sending | `server/src/modules/requests/request-secrets.ts`, `server/src/infrastructure/crypto/secrets.ts` |
| One definition of "credential header" (storing, redirects, redaction) | `server/src/shared/sensitive-names.ts` |
| Numeric limits and their configuration | `server/src/shared/limits.ts`, `server/src/config/env.schema.ts` |

# 3. Threats, defences and the tests that prove them

| # | Threat | Defence | Tests |
| --- | --- | --- | --- |
| 1 | **SSRF:** request to `localhost`, `127.0.0.1`, private ranges or a cloud metadata address | Allow policy: only publicly routable addresses pass. Blocks loopback, 10/8, 172.16/12, 192.168/16, link-local (169.254/16, including AWS, GCP, Azure and Oracle metadata), carrier-grade NAT (including Alibaba metadata), multicast, reserved, documentation ranges, and Azure's 168.63.129.16. IPv6 equivalents. | `ip-policy.test.ts`, `destination-policy.test.ts`, `safe-http-client.ssrf.test.ts` |
| 2 | **Disguised addresses:** `2130706433`, `0x7f.1`, `0177.0.0.1`, `127.1`, `::ffff:127.0.0.1`, NAT64 and 6to4 forms, fullwidth and Arabic digits, percent-encoding, trailing dots, backslash and `@` tricks, NUL and newline characters | The WHATWG URL parser rewrites numeric and Unicode forms before the check; the same parsed host is used for the check and the connection. IPv4 hidden inside IPv6 (mapped, NAT64) is judged by the embedded address; 6to4 and Teredo are blocked outright. Leading zeros, zone IDs, whitespace and control characters are refused. | `ip-policy.test.ts`, `destination-policy.test.ts` ("URL parsing tricks") |
| 3 | **Names that point inside:** `localhost`, `*.internal`, `*.local`, single-word names, a public name whose DNS answer is private | Name rules before any lookup. After resolution, **every** answer must be allowed; one bad answer refuses the host. | SSRF suite |
| 4 | **DNS rebinding:** a name resolves to a public address when checked and a private one when connected | Resolution and validation happen together inside the connection's own lookup; the address checked is the address used. There is no second lookup. Redirect hops resolve and check again. The address actually connected to is also checked before any data is sent. | "DNS rebinding" tests |
| 5 | **Redirect to an internal address** | Redirects are followed by hand. Each target gets the full check. Maximum 3 (configurable, never above 5). A refused target is reported as `REDIRECT_BLOCKED`; the internal server is never contacted. | `safe-http-client.redirects.test.ts` |
| 6 | **Credential leak through a redirect** | Every credential header (`Authorization`, `Cookie`, `Proxy-Authorization`, `X-API-Key`, `X-Auth-Token`, `X-Access-Token`) is removed when a redirect changes origin. **Found and fixed on 2026-11-27:** only the first three used to be removed. | redirects suite ("every credential header stays with its origin") |
| 7 | **Non-HTTP protocols** (`file:`, `ftp:`, `gopher:`, `data:`) | Only `http:` and `https:` are accepted, also on redirects. | destination and redirects suites |
| 8 | **Credentials inside a URL** | Refused, so they never reach logs or `Referer` headers. | destination and prepare tests |
| 9 | **Reaching arbitrary services on a public host** (mail, SSH, databases, caches) | **Explicit allow list of destination ports**, default 80, 443, 8080 and 8443, configurable (`EXECUTION_ALLOWED_PORTS`). Ports of risky services (SSH, mail, DNS, databases, file sharing, Redis, Docker and similar, 38 in all) are **always** refused, even if listed. Checked before any DNS lookup. | `destination-policy.test.ts`, `env.test.ts`, SSRF suite |
| 10 | **Client-chosen transport settings** (proxy, agent, DNS, redirect rules) | Request bodies are validated with strict schemas; any unknown field is rejected, never honoured. The client ignores proxy environment variables. The relaxed test policy exists only as a constructor argument in test code, never as configuration. | `execution.test.ts` "input checks", proxy test |
| 11 | **Header injection and request smuggling** | Header names must be valid tokens (and not `__proto__`); values may not contain line breaks or control characters; `Host`, `Content-Length`, `Transfer-Encoding`, `Connection`, `Expect`, `Accept-Encoding` and similar are set by the engine only. A URL path cannot inject a header or a second request. | `prepare-request.test.ts`, `safe-http-client.hostile.test.ts` |
| 12 | **Memory exhaustion by a huge response** | Reading stops at the configured size (default and maximum 10 MB of decoded data); the result says it was truncated. Nothing larger is buffered. See residual risk 7 for the arithmetic across many requests. | size-limit tests, `execution-limits.test.ts` |
| 13 | **Compression bomb** (gzip, deflate, brotli) | The limit applies after decompression; at most two encoding layers; unknown encodings are refused. 60 MB of zeros compressed to a few hundred kilobytes is cut at the limit in each format. | `safe-http-client.hostile.test.ts` |
| 14 | **Slow or never-ending servers**, including slow-drip headers and a TLS handshake that never completes | One deadline covers DNS, connect, TLS, send, wait and read across all redirects (default 30 s, maximum 60 s, both configurable downwards). | timeout tests, `safe-http-client.hostile.test.ts` |
| 15 | **Resource abuse by one user or many** | 5 concurrent executions per user, 50 per server, 60 per minute per user. All configurable within ceilings. Slots are taken **before** any credential is decrypted and released on every outcome, including errors, timeouts and unreadable secrets. | `execution-limits.test.ts`, `concurrency-limiter.test.ts` |
| 16 | **Orphaned work when the browser leaves** | Closing the connection aborts the outbound request. | cancellation test |
| 17 | **TLS downgrade or impersonation** | Certificate checks are always on. The original host name is used for SNI and certificate matching even though the connection goes to a pinned IP. | `safe-http-client.tls.test.ts` |
| 18 | **Information leakage in errors** | Errors use fixed generic messages: no IP addresses, paths, query strings, certificate details, key material or stack traces. DNS failures of every kind are reported as one plain "not found". | tests assert absence of these strings |
| 19 | **Secrets in logs** | One audit line per execution: user, workspace, method, host, outcome, status, size, time. No path, query, headers or bodies. The access log keeps only id, method, path and status. The logger also masks any configuration header value, stored secret or key that might be logged by mistake. | `http-serializers.test.ts`, `logger-secrets.test.ts`, `execution.test.ts`, `execution-secrets.test.ts` |
| 20 | **Cross-user abuse** | Workspace membership is checked server-side; a saved request can be executed only from its own workspace; user and workspace come from the session. A stored secret can be referenced only from its own request. | `execution.test.ts`, `execution-secrets.test.ts`, authorization suites |
| 21 | **Hostile response content** | The body is returned as JSON text data. Binary content is not sent as text. The client must never render it as HTML. | `response-body.test.ts`, `execution.test.ts` |
| 22 | **Execution used before it is safe** | Master switch `EXECUTION_ENABLED`: on by default in development and test, **off in production** unless set explicitly. | `env.test.ts`, `execution.test.ts` |
| 23 | **Slow DNS freezing the whole server** | The default DNS lookup used the operating system resolver, which runs on a 4-thread pool shared with password hashing and file access. It now uses Node's c-ares resolver, which does not, with 3 s timeouts. **Found and fixed on 2026-11-27.** | `dns-resolver.test.ts` |
| 24 | **Stored credentials exposed through the API or database** | Encrypted at rest (AES-256-GCM), returned masked, decrypted only in memory just before sending. See `secrets-management.md`. | `requests-secrets.test.ts`, `execution-secrets.test.ts`, `secrets-migration.test.ts` |
| 25 | **A public demo used as a free proxy by strangers** (anyone can sign up) | **Free trial** (`EXECUTION_TRIAL_ENABLED`): every account that is not on the operator's full-access list gets one window of 15 minutes from its first request, 20 requests, and **only the approved test sites** (`EXECUTION_TRIAL_HOSTS`, exact host names, no subdomains, no addresses). **No redirects are followed**, so an approved site cannot pass the request on. The host is checked on the final address after variables, before the request is counted. All accounts together may use 500 trial requests in any 24 hours, which limits abuse through many throwaway accounts. Counts are stored in the database (`ExecutionTrial`), updated under one lock, so simultaneous requests cannot pass the limit and a restart does not reset anything. A trial cannot be renewed. | `trial.test.ts`, `execution-trial.test.ts`, `env.test.ts`, `allow-lists.test.ts` |
| 26 | **A public server opened to everyone by one setting** | In production, `EXECUTION_ENABLED=true` is **refused at startup** unless `EXECUTION_TRIAL_ENABLED=true` is also set. The full-access list is read from the server's settings and matched to the stored address of the signed-in account, never to anything the browser sends. | `env.test.ts`, `execution-trial.test.ts` |

# 4. Behaviour you should know about

- A response with status 404 or 500 is a normal result and is preserved exactly. "No answer" cases (blocked, DNS, refused, timeout, TLS, reset) are reported as `transport_error` with a distinct code and no status code. Both come back from our API with HTTP 200; the `outcome` field says which. This was a choice (see section 5).
- `GET` and `HEAD` cannot carry a body. Asking for one is an error rather than a silent drop.
- Variables such as `{{baseUrl}}` cannot be resolved until environments exist. A request that uses them is refused with the variable names listed.
- A credential typed in an editor and sent without saving is used as typed and never stored. A saved one is decrypted at send time.
- Redirects from `POST` on 301 or 302 become `GET` without a body; 307 and 308 keep method and body; 303 becomes `GET`.
- The system "hosts" file may or may not be consulted by the DNS resolver, depending on the platform. This does not matter for safety: every answer goes through the address policy.

# 5. Configuration and decisions

All limits are validated at startup and can be tightened. None can be raised above the accepted ceilings. The server refuses to start on an invalid value.

| Setting | Default | Ceiling or range |
| --- | --- | --- |
| `EXECUTION_ENABLED` | on in development and test, **off in production** | true or false |
| `EXECUTION_TRIAL_ENABLED` | off | true or false. In production, `EXECUTION_ENABLED=true` needs this on |
| `EXECUTION_TRIAL_MINUTES` | 15 | 1 to 1 440 |
| `EXECUTION_TRIAL_MAX_REQUESTS` | 20 | 1 to 1 000 |
| `EXECUTION_TRIAL_DAILY_LIMIT` | 500 | 1 to 100 000 (all accounts together, any 24 hours) |
| `EXECUTION_TRIAL_HOSTS` | `jsonplaceholder.typicode.com`, `httpbin.org`, `postman-echo.com` | host names only, at most 50 |
| `EXECUTION_FULL_ACCESS_EMAILS` | empty | addresses, at most 50. **List only addresses that already have an account** |
| `EXECUTION_MAX_CONCURRENT_PER_USER` | 5 | 1 to 20 |
| `EXECUTION_MAX_CONCURRENT_GLOBAL` | 50 | 1 to 500 |
| `EXECUTION_RATE_LIMIT_PER_MINUTE` | 60 | 1 to 10 000 |
| `EXECUTION_MAX_RESPONSE_BYTES` | 10 MB | up to 10 MB |
| `EXECUTION_DEFAULT_TIMEOUT_MS` | 30 000 | up to the maximum |
| `EXECUTION_MAX_TIMEOUT_MS` | 60 000 | up to 60 000 |
| `EXECUTION_MAX_REDIRECTS` | 3 | 0 to 5 |
| `EXECUTION_ALLOWED_PORTS` | 80, 443, 8080, 8443 | any ports except the always-blocked ones |
| `EXECUTION_INSTANCE_COUNT` | 1 | 1 to 100 |

Decisions (the first six were proposed in the first review and implemented on request on 2026-11-27):

| Topic | Decision |
| --- | --- |
| Global concurrency | 50 at once across all users; per-user 5; 60 per minute per user |
| Bodies on GET and HEAD | Refused |
| Upstream statuses | Preserved exactly, including 4xx and 5xx, and kept distinct from transport errors |
| Ports | Explicit allow list (default 80, 443, 8080, 8443) plus an always-blocked set, replacing the earlier block list |
| API result for "no answer" | HTTP 200 with `outcome: "transport_error"` (the architecture document suggested 502 or 504) |
| Names without a dot, `.local`, `.internal`, `.lan` and similar | Refused before any lookup |
| Redirect from HTTPS to HTTP | Allowed (credentials are removed if the origin changes) |

**Several server processes.** The request limits are counted in memory inside each process. `EXECUTION_INSTANCE_COUNT` makes each process enforce its **share** of every limit: the limit divided by the number of processes, rounded down, at least 1. Every process enforces its share on its own, so the whole deployment stays within the limit **whichever process a request reaches**. Costs: a user always routed to one process gets only that process's share; rounding down can leave a little unused; if there are more processes than the limit allows, each still gets 1, so the total can exceed the limit; counters restart when a process restarts. If you run more than one process, set this number. If you do not, each process enforces the full limit and the deployment as a whole allows up to N times as much.

# 6. Residual risks and what is NOT covered

1. **Application-level protection only.** Decision 11 deferred a separate egress proxy. If a bug were found in the IP policy, nothing outside the application would stop the connection. Before public launch, add network-level egress rules (a firewall or proxy that cannot reach private ranges) so security does not depend on this code alone.
2. **Platform quirks are untested here.** The tests ran on Windows with local servers. The address checks are pure and platform independent, but real DNS behaviour against the live internet has not been exercised, by design.
3. **Raw compressed bytes are not separately capped.** Output is capped, and the overall deadline (at most 60 s) bounds how long a hostile server can keep a connection busy. A server that streams endless data that decompresses to nothing can occupy one of the user's slots until the deadline.
4. **IP checks cannot know about your own infrastructure.** Anything reachable on a genuinely public address is reachable. If a database or admin panel has a public IP, this engine can reach it (as any user on the internet can). Keep such services off public addresses.
5. **Limits are per process.** Sharing them with `EXECUTION_INSTANCE_COUNT` is an approximation, not a shared counter. There is no shared store, because the architecture decision is no Redis or extra infrastructure in the MVP.
6. **Fresh DNS lookups are not cached.** Each hop resolves again, which is safer but adds latency and sends a DNS query per request.
7. **Memory under load.** One execution can hold a response of up to 10 MB as raw bytes, again as decoded text, and again inside the JSON reply: roughly 30 to 50 MB at its peak (an estimate, **not measured**). With the default 50 concurrent executions, the worst case is on the order of 1.5 to 2.5 GB. On a small server, lower `EXECUTION_MAX_CONCURRENT_GLOBAL` or `EXECUTION_MAX_RESPONSE_BYTES`. A shared memory budget across executions would remove this guesswork and is not built.
8. **Per-user fairness is by account.** A person can create several accounts. Registration is limited per IP address (10 attempts per 15 minutes) and since 2026-12-02 sending can require a confirmed email address (`REQUIRE_VERIFIED_EMAIL`); there is still no per-network execution quota.
9. **Credentials in request bodies and URLs.** Header credentials are encrypted; a secret typed into a request body is not detected or encrypted.
10. **The encryption key is the single point of protection for stored credentials.** Anyone with the database and the key, or control of the running server, can read them. Key rotation of stored data is not automated (see `secrets-management.md`).
11. **No automated test against real third-party infrastructure**, deliberately.

# 7. Release gate for turning execution on in production

**Decision (2026-12-09, approved by the owner): a public demo may run with the free trial (threat 25) before this gate is complete.** The trial limits sending to approved test sites, a short window and a small daily total, so the open-proxy risk this gate guards against is much smaller; it is not removed. Accounts on `EXECUTION_FULL_ACCESS_EMAILS` can reach any public site, so list only the owner's own accounts, which must already exist (email confirmation is off while no mail can be sent, so a listed address that nobody has registered could be registered by a stranger). The items below are still required before sending is opened to **everyone** (`EXECUTION_ENABLED=true` without the trial, which production refuses).

All of these must be true before `EXECUTION_ENABLED=true` on a public server without the trial:

- [ ] The full automated suite passes, including the SSRF, redirect, DNS rebinding, size, compression, timeout and secrets suites.
- [ ] Network-level egress restrictions are in place (residual risk 1).
- [ ] An independent review of `ip-policy.ts`, `destination-policy.ts`, `safe-http-client.ts` and `request-secrets.ts` has been done.
- [ ] `EXECUTION_INSTANCE_COUNT` matches the number of server processes, and the concurrency and memory limits suit the machine (residual risks 5 and 7).
- [ ] A production `ENCRYPTION_KEY` has been generated, is stored safely and backed up, and differs from every other environment's.
- [ ] Logging has been checked on the deployed system for absence of URLs, headers and bodies.
- [ ] Abuse controls for new accounts are decided (verification, quotas).
- [ ] Rate and concurrency limits are reviewed for the expected number of users.

# 8. Request history (Phase 5)

- A history row has **no column** for headers, bodies or query strings, so those cannot be stored by mistake. The URL is stored as origin and path only (`urlForHistory` in `shared/redaction.ts`); fragments and credentials before the host are dropped.
- Known gap: a secret placed inside the URL **path** (for example `/bot<token>/send`) cannot be told apart from an ordinary path. Users can delete entries or clear their history; retention is limited (500 runs per user per workspace, 30 days, configurable).
- A user sees and deletes only their own runs, in a workspace they belong to; the identity and workspace come from the session, never from the request.
- Recording is best effort and happens after the outbound slot is released, so a history failure never hides a response and never holds a slot.

# 9. Variables and environments (Phase 6)

- **Substitution is one pass.** A value containing `{{other}}` is not expanded again, so a variable cannot pull a secret into a place its author did not write.
- **The result is validated like typed text.** A variable value with a line break in a header, credentials in a URL, or a private destination is refused by the same checks as before; the destination checks (SSRF, ports, DNS pinning, redirects) run on the final URL.
- **Header names are never filled in.**
- **Environment ownership.** `environmentId` is a selector only: it is looked up inside the caller's own workspace, and an unknown id and another user's id get the same 404.
- **No fallback.** With no environment, or an environment that lacks a name, the request is refused and nothing is sent; messages name variables, never values.
- **Secrets in transit through our code.** Decrypted after an execution slot is held, kept in memory for the call, never in history (stored as `{{name}}`), logs (the audit line hides the host if a secret is in the URL) or responses.
- Residual risk: the other server may echo a secret back; the user who owns it sees it in their response, and it is not stored.

# 10. Uploaded documents and logging (security review of Phases 5 to 8)

- **Untrusted documents are read in a worker thread** (`documentation/openapi/analyze-isolated.ts`) with a time limit (4 s), a memory limit (512 MB) and an empty environment, because validating a hostile 2 MB document on the main thread took 6.3 s and would freeze every user. Reading a document never touches the database or the network.
- **Errors are logged through an allow-list** (`serializeError`): kind, message, code, stack and the table name only. A database error otherwise carries the failing row with every value.
- Details and residual risks: `docs/tasks.md` section 23.

# 11. Authentication helper (FR-07)

- **Redirect leak fixed.** A credential in a header with a custom name (an API key header) was forwarded to the target of a cross-origin redirect, because only a fixed list of names was dropped. The auth setting now names the headers it adds, and the HTTP client drops them too (`credentialHeaders`). A test shows the old behaviour without the list and the fix with it.
- **HTTPS rule.** Credentials from the auth setting are refused over `http://` to a remote host (checked after variables are filled in, so a variable cannot slip an `http://` base URL past the rule). Local addresses are exempt.
- **No new place for plain text.** Stored credentials are encrypted (purpose `request-auth`, so a value cannot be decrypted as a header secret or an environment secret), masked in the API, decrypted only inside `resolveExecutionSource` after an execution slot is held, kept out of history and logs, and out of every error message.
- A credential that arrives through a variable is checked for line breaks like any header value.
