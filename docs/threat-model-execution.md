**File:** `threat-model-execution.md`
**Document type:** Security design and release gate for outbound request execution
**Status:** Phase 4 implemented and tested locally. **Not approved for public exposure.**
**Last updated:** 2026-11-27

# 1. What is being protected

DevAPI Studio sends HTTP requests on behalf of a signed-in user. That makes the server a "request relay": a user chooses the destination. The risk is that someone uses it to reach things they must not, such as the server's own network, cloud credentials, other users' data, or third parties they want to harm.

**Assets:** the server's internal network and cloud metadata; other users' data and sessions; the database; availability of the server; third-party servers that could be attacked through us; credentials that users type into requests.

**Actors:** a signed-in user acting maliciously; a signed-in user making an honest mistake; a malicious or compromised destination server; a network attacker between us and the destination.

# 2. Where the code lives

| Piece | File |
| --- | --- |
| Which IP addresses are allowed (the one authoritative rule) | `server/src/infrastructure/http/ip-policy.ts` |
| URL, scheme, host name and port checks | `server/src/infrastructure/http/destination-policy.ts` |
| Connecting, DNS pinning, redirects, limits, timeouts | `server/src/infrastructure/http/safe-http-client.ts` |
| Turning an editor request into an outbound call | `server/src/modules/execution/prepare-request.ts` |
| Per-user and global concurrency | `server/src/modules/execution/concurrency-limiter.ts` |
| The endpoint, switch and audit line | `server/src/modules/execution/` |
| Numeric limits | `server/src/shared/limits.ts` |

# 3. Threats, defences and the tests that prove them

| # | Threat | Defence | Tests |
| --- | --- | --- | --- |
| 1 | **SSRF:** request to `localhost`, `127.0.0.1`, private ranges or a cloud metadata address | Allow policy: only publicly routable addresses pass. Blocks loopback, 10/8, 172.16/12, 192.168/16, link-local (169.254/16, including AWS, GCP, Azure and Oracle metadata), carrier-grade NAT (including Alibaba metadata), multicast, reserved, documentation ranges, and Azure's 168.63.129.16. IPv6 equivalents. | `ip-policy.test.ts` (92), `destination-policy.test.ts`, `safe-http-client.ssrf.test.ts` |
| 2 | **Disguised addresses:** `2130706433`, `0x7f.1`, `0177.0.0.1`, `127.1`, `::ffff:127.0.0.1`, NAT64 and 6to4 forms | The WHATWG URL parser rewrites numeric forms to dotted form before the check. IPv4 hidden inside IPv6 (mapped, NAT64) is judged by the embedded address; 6to4 and Teredo are blocked outright. Leading zeros and zone IDs are refused. | `ip-policy.test.ts`, `destination-policy.test.ts`, SSRF suite |
| 3 | **Names that point inside:** `localhost`, `*.internal`, `*.local`, single-word names, a public name whose DNS answer is private | Name rules before any lookup. After resolution, **every** answer must be allowed; one bad answer refuses the host. | SSRF suite |
| 4 | **DNS rebinding:** a name resolves to a public address when checked and a private one when connected | Resolution and validation happen together inside the connection's own lookup; the address checked is the address used. There is no second lookup. Redirect hops resolve and check again. The address actually connected to is also checked before any data is sent. | "DNS rebinding" tests (one lookup per hop; a changed answer between hops is blocked) |
| 5 | **Redirect to an internal address** | Redirects are followed by hand, never automatically. Each target gets the full check. Maximum 3. A refused target is reported as `REDIRECT_BLOCKED`; the internal server is never contacted. | `safe-http-client.redirects.test.ts` |
| 6 | **Credential leak through a redirect** | `Authorization`, `Cookie` and `Proxy-Authorization` are removed when a redirect changes origin. | redirects suite |
| 7 | **Non-HTTP protocols** (`file:`, `ftp:`, `gopher:`, `data:`) | Only `http:` and `https:` are accepted, also on redirects. | destination and redirects suites |
| 8 | **Credentials inside a URL** | Refused, so they never reach logs or `Referer` headers. | destination and prepare tests |
| 9 | **Dangerous ports** (SMTP, SSH, databases, SMB, RDP, Redis and similar) | Port blocklist (PROPOSED list, see section 5). | destination suite |
| 10 | **Client-chosen transport settings** (proxy, agent, DNS, redirect rules) | Request bodies are validated with strict schemas; any unknown field is rejected, never honoured. The client ignores proxy environment variables. The relaxed test policy exists only as a constructor argument in test code, never as configuration. | `execution.test.ts` "input checks", proxy test |
| 11 | **Header injection and request smuggling** | Header names must be valid tokens; values may not contain line breaks or control characters; `Host`, `Content-Length`, `Transfer-Encoding`, `Connection`, `Expect`, `Accept-Encoding` and similar are set by the engine only. | `prepare-request.test.ts`, client tests |
| 12 | **Memory exhaustion by a huge response** | Reading stops at 10 MB of decoded data; the result says it was truncated. Nothing larger is buffered. | size-limit tests, `execution.test.ts` |
| 13 | **Compression bomb** | The limit applies after decompression; at most two encoding layers; unknown encodings are refused. A 50 MB zero-filled gzip of about 50 KB is cut at the limit. | compression tests |
| 14 | **Slow or never-ending servers** | One deadline covers DNS, connect, TLS, send, wait and read across all redirects (default 30 s, maximum 60 s). | timeout tests |
| 15 | **Resource abuse by one user** | 5 concurrent executions per user, 50 per server (PROPOSED), 60 per minute per user (configurable). Slots are released on every outcome. | `concurrency-limiter.test.ts`, `execution.test.ts`, `rate-limit.test.ts` |
| 16 | **Orphaned work when the browser leaves** | Closing the connection aborts the outbound request. | cancellation test |
| 17 | **TLS downgrade or impersonation** | Certificate checks are always on. The original host name is used for SNI and certificate matching even though the connection goes to a pinned IP. | `safe-http-client.tls.test.ts` |
| 18 | **Information leakage in errors** | Errors use fixed generic messages: no IP addresses, paths, query strings, certificate details or stack traces. | tests assert absence of these strings |
| 19 | **Secrets in logs** | One audit line per execution: user, workspace, method, host, outcome, status, size, time. No path, query, headers or bodies. The access log keeps only id, method, path and status. | `http-serializers.test.ts`, `execution.test.ts` "secrets stay out of the logs" |
| 20 | **Cross-user abuse** | Workspace membership is checked server-side; a saved request can be executed only from its own workspace; user and workspace come from the session. | `execution.test.ts`, existing authorization suites |
| 21 | **Hostile response content** | The body is returned as JSON text data. Binary content is not sent as text. The client must never render it as HTML. | `response-body.test.ts`, `execution.test.ts` |
| 22 | **Execution used before it is safe** | Master switch `EXECUTION_ENABLED`: on by default in development and test, **off in production** unless set explicitly. | `env.test.ts`, `execution.test.ts` |

# 4. Behaviour you should know about

- A response with status 404 or 500 is a normal result. "No answer" cases (blocked, DNS, timeout, TLS, reset) are reported as `transport_error` with a code. Both come back from our API with HTTP 200; the `outcome` field says which. This was a choice (see section 5).
- `GET` and `HEAD` cannot carry a body. Asking for one is an error rather than a silent drop.
- Variables such as `{{baseUrl}}` cannot be resolved until environments exist. A request that uses them is refused with the variable names listed.
- Typed `Authorization` and `Cookie` headers are sent but never saved (saving rejects plaintext credentials; the `Cookie` exception is described in `tasks.md`).
- Redirects from `POST` on 301 or 302 become `GET` without a body; 307 and 308 keep method and body; 303 becomes `GET`.

# 5. Decisions made here (PROPOSED, please review)

| Topic | Chosen default |
| --- | --- |
| Blocked ports | 22, 23, 25, 110, 111, 119, 135, 137-139, 143, 445, 465, 587, 993, 995, 1433, 3306, 3389, 5432, 5900, 6379. All other ports are allowed. |
| Global concurrency | 50 at once across all users (the accepted list covers only the per-user limit of 5) |
| Per-user rate | 60 executions per minute |
| API result for "no answer" | HTTP 200 with `outcome: "transport_error"` (the architecture document suggested 502 or 504) |
| Names without a dot, `.local`, `.internal`, `.lan` and similar | Refused before any lookup |
| Request bodies on GET/HEAD | Refused |
| Redirect from HTTPS to HTTP | Allowed (credentials are removed if the origin changes) |

# 6. Residual risks and what is NOT covered

1. **Application-level protection only.** Decision 11 deferred a separate egress proxy. If a bug were found in the IP policy, nothing outside the application would stop the connection. Before public launch, add network-level egress rules (a firewall or proxy that cannot reach private ranges) so security does not depend on this code alone.
2. **Platform quirks are untested here.** The tests ran on Windows with local servers. The address checks are pure and platform independent, but real DNS behaviour (for example how a host's resolver handles odd answers) has not been exercised against the live internet by design.
3. **Raw compressed bytes are not separately capped.** Output is capped at 10 MB, and the overall deadline (at most 60 s) bounds how long a hostile server can keep a connection busy. A server that streams endless data that decompresses to nothing can occupy one of the user's 5 slots until the deadline.
4. **IP checks cannot know about your own infrastructure.** Anything reachable on a genuinely public address is reachable. If a database or admin panel has a public IP, this engine can reach it (as any user on the internet can). Keep such services off public addresses.
5. **Per-process counters.** Concurrency and rate limits are in memory. With more than one server process each has its own count.
6. **Fresh DNS lookups are not cached.** Each hop resolves again, which is safer but adds latency and relies on the platform resolver.
7. **A user can still send requests that are harmful to a public third party** within the rate limits. Rate limits and per-user accountability (the audit line) reduce but do not remove this. Account verification and abuse handling are needed before public signup.
8. **Cookie values in saved headers are stored unencrypted** (decision 7 allows manually configured Cookie headers). Encryption at rest is planned with environment secrets.
9. **No automated test against real third-party infrastructure**, deliberately.

# 7. Release gate for turning execution on in production

All of these must be true before `EXECUTION_ENABLED=true` on a public server:

- [ ] The full automated suite passes, including the SSRF, redirect, DNS rebinding, size and timeout suites.
- [ ] Network-level egress restrictions are in place (residual risk 1).
- [ ] An independent review of `ip-policy.ts`, `destination-policy.ts` and `safe-http-client.ts` has been done.
- [ ] Logging has been checked on the deployed system for absence of URLs, headers and bodies.
- [ ] Abuse controls for new accounts are decided (verification, quotas).
- [ ] Cookie header storage is encrypted, or the decision to store it as typed is re-confirmed.
- [ ] Rate and concurrency limits are reviewed for the expected number of users.
