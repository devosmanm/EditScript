**File:** `tasks.md`
**Document type:** Project backlog and progress tracker
**Version:** 1.0
**Status:** Backend Phases 0 to 8 and the front end for them are built and verified. Execution is **not approved for public exposure** (see docs/threat-model-execution.md section 7). The checklists in sections 1 to 3 below are historical and were not ticked as work was done: sections 19 to 28 hold the real progress.
**Last updated:** 2026-11-30

# 1. Current project status

DevAPI Studio is in the requirements and architecture planning stage.

**Verified completed work**

- [x]  Chosen an independent API documentation and testing platform as the project.
- [x]  Created the initial Software Requirements Specification (SRS).
- [x]  Created the System Architecture & Technical Design document.
- [x]  Agreed on a modular-by-feature code organization approach.
- [x]  Agreed to use dedicated reusable utility functions and avoid duplicated code.
- [x]  Agreed to use explicit imports/exports, centralized configuration and centralized logging standards.
- [ ]  Review and confirm the architecture decisions as a complete baseline.
- [ ]  Create the application repository and begin Phase 0.

No application code, database schema, deployed service or working feature is recorded as completed yet.

# 2. Current milestone

**Milestone 0 — Project documentation and engineering baseline**

Goal: establish the documents and coding standards that will guide implementation.

- [x]  Product requirements baseline (existing SRS retained and organized as `prd.md`).
- [x]  Architecture baseline (existing architecture document retained and organized as `architecture.md`).
- [x]  Coding standards documented in `rules.md`.
- [x]  UI/UX direction documented in `design.md`.
- [x]  Task/progress tracker created.
- [x]  Project context/memory document created.
- [ ]  Review PRD and architecture for contradictions.
- [ ]  Confirm proposed ADRs and mark only reviewed decisions as Accepted.
- [ ]  Define initial Phase 0 acceptance criteria.

# 3. Next actions — recommended order

## P0 — Before coding

- [ ]  Review the PRD: confirm MVP scope and acceptance criteria.
- [ ]  Review architecture: confirm modular monolith, client/server boundary and workspace data ownership.
- [ ]  Confirm database and authentication approach.
- [ ]  Review outbound request execution security design; do not expose an unrestricted proxy.
- [ ]  Confirm repository structure and file/module naming rules.
- [ ]  Choose local PostgreSQL installation approach.
- [x]  Create an initial README with setup and project goals.

## P1 — Phase 0: Foundation

- [x]  Create Git repository. (Initial commit made and pushed to github.com/usmanm2737/devapi on 2026-11-27.)
- [x]  Create `client/`, `server/` and `docs/` structure.
- [x]  Initialize React + TypeScript + Vite frontend.
- [x]  Initialize Express + TypeScript backend.
- [x]  Add lint, formatting and type-check scripts.
- [x]  Add test runner and basic smoke tests.
- [x]  Add validated environment configuration.
- [x]  Add centralized logger.
- [x]  Add centralized error handling.
- [x]  Add `.env.example` and verify `.env` is ignored by Git.
- [x]  Add a health endpoint and verify the frontend can call the backend through the development proxy.

**Phase 0 Definition of Done**

- Frontend and backend start locally.
- Type checking and linting run successfully.
- A basic test passes.
- Configuration is validated at startup.
- Secrets are not committed.
- Logger and error middleware are centralized.
- README explains how to run the project.

## P2 — Phase 1: Database and identity

- [x]  Provide a PostgreSQL database. (Decision: hosted Supabase dev project, session pooler, instead of a local install.)
- [x]  Configure Prisma and database connection.
- [x]  Design User, Session, Workspace and WorkspaceMember models.
- [x]  Create and run the first migration.
- [x]  Implement registration, login, logout and current-session endpoint.
- [x]  Create a personal workspace during registration.
- [x]  Add authentication and workspace authorization tests.

## P3 — Phase 2: Collections and saved requests

- [x]  Implement collection CRUD.
- [x]  Implement folder hierarchy and ownership rules.
- [x]  Implement saved request CRUD.
- [x]  Add frontend collections navigation.
- [x]  Add request save/reopen/edit flow.
- [x]  Add IDOR and ownership regression tests.

## P4 — Phase 3: Request builder

- [x]  Implement method and URL controls.
- [x]  Implement query parameter and header editors.
- [x]  Implement JSON/raw request body editor.
- [x]  Implement client-side validation and unsaved-change handling.
- [x]  Add environment selector placeholder/state. (A disabled "No environment" selector; real environments come in a later phase.)
- [x]  Verify saved request configuration survives refresh.

## P5 — Phase 4: Secure execution engine

- [x]  Design and test destination/IP validation.
- [x]  Implement controlled DNS resolution and connection pinning.
- [x]  Implement manual redirect handling and per-hop validation.
- [x]  Add timeout, body-size, response-size and concurrency limits.
- [x]  Normalize HTTP responses and transport errors.
- [x]  Add SSRF, DNS rebinding, redirect and resource-limit regression tests.
- [x]  Keep public execution disabled until security tests pass.

## P6 — Phase 5 onward

- [x]  Response viewer and sanitized history (Phase 5, section 19). Built and verified; not committed until the user approves.
- [x]  Environments and encrypted secrets (Phase 6, section 20). Built and verified; not committed until the user approves.
- [x]  OpenAPI 3.1 document model, validation, import and export (Phase 7, section 21). Server and UI built and verified; the UI is not yet linked from the app shell (see section 21). Not committed until the user approves.
- [x]  Documentation reference viewer: own React viewer instead of Scalar (ADR-007 accepted 2026-11-28, section 27). Built and tested; not committed until the user approves.
- [~]  Declarative assertion editor and evaluator (Phase 8). **Backend done** (section 22): storage, evaluator and the test endpoint. The editor UI is not built.
- [ ]  End-to-end tests, CI, security review and deployment.

# 4. Backlog rules

- Every task should describe one independently verifiable outcome.
- Do not mark a task complete until the behavior is implemented and verified.
- Use statuses: Backlog, Ready, In Progress, Blocked, Review and Done.
- Add a blocker and next action when a task is Blocked.
- Add acceptance criteria for features with meaningful behavior.
- Keep implementation tasks linked to the relevant PRD/architecture/rules/design section.
- Do not invent owners, due dates or completion percentages.
- Split tasks that are too large to estimate or verify.
- Keep future ideas in a separate backlog section so they do not silently enter MVP scope.

# 5. Decisions and blockers

**Known decisions**

- The project is independent and not an extension of the MOB Shopify project.
- The planned stack is React/TypeScript, Express/TypeScript, PostgreSQL, Prisma, Zod, TanStack Query, OpenAPI 3.1 and an own React reference viewer (ADR-007; Scalar was dropped).
- Modular monolith is the proposed deployment architecture.
- Features are organized into separate modules.
- Shared utility functions should prevent repeated implementations without creating a giant catch-all utility file.
- A single centralized backend logger and centralized config module are required.

**Open decisions**

- Final approval of architecture ADRs.
- Exact initial database schema and deletion behavior.
- Local PostgreSQL setup.
- Session expiry/CSRF implementation details.
- Whether a dedicated egress proxy is needed before public launch.

# 6. Change log

| Date | Update |
| --- | --- |
| 2026-11-26 | Organized project requirements and architecture documentation; added coding rules, design direction, task tracker and project memory. |
| 2026-11-27 | Security review of the backend of Phases 5 to 8: 2 real findings fixed (section 24). |
| 2026-11-27 | Phase 8 backend (declarative assertions: storage, evaluator, test endpoint) built (section 22). Not committed yet. |
| 2026-11-27 | Phase 7 (OpenAPI 3.1 import, revisions, export) built (section 21). Not committed yet. |
| 2026-11-27 | Phase 6 (environments, `{{variables}}`, encrypted secret variables) built (section 20). Not committed yet. |
| 2026-11-27 | Phase 5 (Send button, response viewer, sanitized history) built and verified (section 19). Not committed yet. |
| 2026-11-27 | Hardening round before Phase 5: credential encryption, configurable limits, port allow list, second security review (section 18). Committed and pushed on 2026-11-27 with the user's approval. |
| 2026-11-27 | Phase 4 (secure execution engine) built and verified (sections 16 and 17). New: `docs/threat-model-execution.md`. |
| 2026-11-27 | The user accepted the 12 pending decisions and set the test-data rules (section 14). Applied to code: idle session expiry, session rotation, 8 KB URL, 5 MB body, per-route body limits, Cookie headers allowed, run-scoped test cleanup. Phase 3 (request builder) built and verified (section 15). |
| 2026-11-27 | Phase 1 front end (login/register/sign-out screens) and Phase 2 (collections, folders, saved requests) built and verified (see sections 12 and 13). |
| 2026-11-27 | Phase 1 built and verified (see sections 10 and 11). |
| 2026-11-27 | Phase 0 built and verified (see section 8). Accepted review decision 1: auth, sessions and workspace are Phase 1 prerequisites (PRD milestones updated). `controller` renamed to `handler` in rules.md. |

Update this page whenever a task starts, becomes blocked, is completed and verified, or a project decision changes.

## 7. Senior engineering review — 2026-11-26

- [x]  Completed a documentation-level review of the PRD, architecture, coding rules, UI/UX direction, tasks and project memory.
- [ ]  Resolve the cross-document decisions and P0 gaps before implementing the affected features.
- [ ]  Convert the proposed non-functional targets into approved measurable acceptance criteria.

Review report: Senior Engineering Review — 2026-11-26

The review is a document/design assessment only. No code, security tests, deployment or NFR compliance has been verified.

## 8. Phase 0 verification — 2026-11-27

Verified by running the commands, not just writing the code:

- `npm run check` (format check, lint, type-check, tests) passed: 8 server tests and 3 client tests.
- `npm run build` passed for client and server.
- The server fails fast with a readable error when `APP_ORIGIN` is missing.
- With both dev servers running, `GET /api/v1/health/live` through the Vite proxy (port 5173) returned `{"data":{"status":"ok"}}`.
- Access logs contain no headers or query strings (checked with a fake API key and bearer token).
- The CI workflow `.github/workflows/ci.yml` exists but has **not run** (no GitHub remote yet).

Not done in Phase 0: `/api/v1/health/ready` (needs the database, so it belongs in Phase 1) and the first Git commit.

## 9. Phase 1 blockers — resolved 2026-11-27

The database blocker is resolved: the user created a dedicated Supabase project and supplied the session-pooler connection string in `server/.env` (gitignored). Review decisions 2 to 7 remain open; none blocked Phase 1, but 2 and 3 must be closed before Phase 4.

## 10. Phase 1 verification — 2026-11-27

Verified by running the code, not just writing it:

- `npm run check` passed: format, lint, type-check and tests. 45 server tests (against the real dev database) and 3 client tests.
- `npm run build` passed, and the compiled server (`node dist/server.js`) started and answered `/api/v1/health/ready`.
- Migration `20261127000000_init` was applied. Verified in the database itself: 4 tables plus Prisma's table all have row-level security on; the lowercase-email and session-expiry CHECK constraints exist; the database rejected an uppercase email.
- Live run through the Vite proxy: register (201 with HttpOnly, SameSite=Lax cookie), `/me`, register without Origin (403), logout (204), replay of the old cookie after logout (401). No password or token appeared in the logs.
- Two-user tests: a user cannot read another user's workspace by changing the ID (404, identical to a nonexistent ID); identity supplied by the client is ignored; logout and expiry revoke access.
- Test data is deleted after the tests; the dev database tables were confirmed empty afterwards.

**Not verified:**

- (Resolved 2026-11-27) CI and the migration on a plain Postgres container have now passed on GitHub Actions.
- No front-end login/register screens yet; Phase 1 is backend only.
- Password reset, email verification and account deletion are not implemented (deferred; open product decisions).

## 11. Defaults chosen in Phase 1 — PROPOSED, please review

These were chosen to make progress. They are not approved decisions. Change them if you disagree.

| Topic | Chosen default | Where |
| --- | --- | --- |
| Session lifetime | 7 days absolute, no sliding or idle timeout | `SESSION_TTL_DAYS` |
| Password rule | 12 to 128 characters, no composition rules | `auth.schema.ts` |
| Password hashing | Argon2id via Node's built-in crypto (19 MiB, 2 passes). The `@node-rs/argon2` native package would not load on this Windows machine. | `infrastructure/crypto/password.ts` |
| CSRF | SameSite=Lax cookie plus a required matching Origin header on POST/PUT/PATCH/DELETE | `middleware/csrf-origin.ts` |
| Rate limit | 10 login/register attempts per IP per 15 minutes, in memory (single process) | `AUTH_RATE_LIMIT_MAX` |
| Duplicate email | Registration answers 409, which reveals that an email is registered. The alternative is an email-confirmation flow. | `auth.service.ts` |
| Unauthorized workspace | 404, the same as a nonexistent workspace | `workspaces.service.ts` |
| User deletion | A user who created a workspace cannot be deleted until the workspace is deleted (`Restrict`) | `schema.prisma` |
| Admin database user | Dev uses the Supabase `postgres` admin account. Switch to a limited `prisma` user before real users or production data. | `server/.env` |
| Row-level security | Enabled on every table in the migration, so Supabase's public REST API cannot read them | migration SQL |
| Prisma version | 7.10.1. npm's `latest` tag points at a release candidate (8.0.0-rc), which was deliberately avoided. | `server/package.json` |

## 12. Phase 2 verification — 2026-11-27

Result: full check passed. 147 server tests (against the real dev database, 405 seconds) and 24 client tests. Format, lint, type-check and production build pass.

Verified by running the code:

- Server: collections, folders and saved requests, including two-user authorization tests that try 28 different ways for a second user to read, change or delete the first user's data (all return 404 and leave the data unchanged), folder loop and depth rules, limits, concurrent creates, and the plaintext-secret rules.
- Client: 24 tests (sign-in flows, sidebar tree, create/rename/delete with confirmation, request create/reopen/edit/duplicate/delete, server error display). Stable across three consecutive runs.
- Database migration `20261127010000_collections_and_requests` applied; row-level security is on for all 8 tables and 10 CHECK constraints exist.
- Test data is deleted after each test file.

**Not verified:**

- CI: the first GitHub Actions run on 2026-11-27 passed every step (install, format, lint, type-check, migration on a plain Postgres container, tests, build), per a screenshot from the user. The 147 server tests took 10 seconds there versus about 400 seconds against the hosted dev database, which confirms the slowness is network latency.
- The browser UI was tested only with automated component tests, not clicked through in a real browser.
- Keyboard-only use and screen-reader behavior of the sidebar menus were not tested.

## 13. Decisions made in Phase 2 — PROPOSED, please review

Nothing here blocks progress. Each is easy to change.

| # | Topic | Chosen default | Alternative |
| --- | --- | --- | --- |
| 1 | API routes | Nested under `/api/v1/workspaces/:workspaceId/...` (collections, folders, requests). The workspace in the URL is only a selector; membership is checked on every call. This differs from the flat routes in architecture.md section 13 and partly closes review decision 3. | Flat routes with the workspace derived from the session |
| 2 | Duplicate names | Allowed everywhere (like Postman). | Unique per parent |
| 3 | Limits | 50 collections per workspace, 200 folders and 500 requests per collection, folders nested at most 5 levels. | Other numbers |
| 4 | Deleting | Deleting a collection or folder deletes everything inside it. The UI asks first. | Block deletion unless empty |
| 5 | Moving | Requests can move between folders and collections. Folders can move only within their collection. | Allow folder moves across collections |
| 6 | Ordering | New items go to the end. The API accepts `sortOrder`, but there is no drag-and-drop yet. | Add drag-and-drop or move up/down buttons |
| 7 | Secrets in saved requests | Authorization/Cookie/API-key headers, sensitive query parameters (token, api_key, key and similar) and credentials in a URL must be written as a `{{variable}}`. Unknown fields such as an `auth` block are rejected. Request bodies are not scanned. This stays until encrypted secrets exist. | Allow plaintext now |
| 8 | Saved request shape | Method, URL template, description and a config with query params, headers, body (none, JSON, text, form) and timeout. Phase 3 may refine it. | |
| 9 | Same-collection integrity | A folder's parent and a request's folder must be in the same collection. This is enforced by the service under a row lock, plus tests, not by a database foreign key, because Prisma cannot express a nullable composite foreign key. | Hand-written composite FK |
| 10 | Unsaved changes | A browser warning when closing the tab. A prompt when navigating inside the app is deferred to Phase 3 (needs a different router setup). | |
| 11 | Account features | Password reset, email verification and account deletion are still not built. They need your decision: which email service, and what happens to a user's data on deletion. | Defer until before public launch |
| 12 | Test database | Tests use the hosted dev database. Each query has real network latency, so the full server suite takes several minutes, and one run had a network stall. A local Docker Postgres would be much faster. CI already uses a container. | Install Docker Desktop |

Known advisory: `npm audit` reports 3 high-severity findings, all from `effect` inside the Prisma CLI (dev tool only, not in the running server). The suggested fix would downgrade Prisma to an old major version, so it was not applied. Revisit when Prisma 8 is stable.

## 14. Accepted decisions — 2026-11-27 (supersede the PROPOSED items where they overlap)

The user answered the 12 pending decisions. Status shows what the code does today.

| # | Decision | Status |
| --- | --- | --- |
| 1 | Nested routes under `/api/v1/workspaces/:workspaceId/...`; membership verified on every call | Implemented |
| 2 | Authentication and workspace ownership are Phase 1 prerequisites | Implemented |
| 3 | Backend-enforced authorization; two-user tests | Implemented (28 cross-user cases) |
| 4 | Strict SSRF protection in the execution engine; execution stays disabled until security tests pass | Phase 4, not built |
| 5 | OpenAPI JSON document is the source of truth; no separate endpoint table; OpenAPI 3.1 | Later phase |
| 6 | Declarative assertions attached to saved requests; no TestSuite in the MVP | Later phase |
| 7 | No persistent cookie jar. Users may send manually configured Cookie headers; show response cookies safely; redact cookie values in logs and history | Cookie header allowed now. Response cookies and history redaction come with Phases 4 to 5 |
| 8 | Deleting a collection removes its folders and requests; deleting a folder removes subfolders and requests; deleting a request removes only itself; workspace deletion needs confirmation; history retention is configurable later | Collection, folder and request deletion implemented. Workspace deletion and history retention not built |
| 9 | Sessions: 30-minute idle expiry, 7-day absolute expiry, HttpOnly, Secure in production, SameSite Lax, CSRF protection, rotation on login, logout invalidates | Implemented (CSRF uses the Origin check) |
| 10 | Limits: request body 5 MB, response 10 MB decompressed, default timeout 30 s, max 60 s, 3 redirects, 5 concurrent executions per user, 100 headers, URL 8 KB, CRUD p95 under 300 ms | URL, body, headers and timeout applied to saved requests. The rest are recorded in `server/src/shared/limits.ts` for Phase 4. The 300 ms target has **not been measured** |
| 11 | No separate egress proxy in the MVP, but application-level SSRF protection is still required; review before public launch | Deferred |
| 12 | OpenAPI import shows a preview and needs confirmation; never silently overwrite; keep the previous document if import fails | Later phase |

**Test and database rules (explicit user instruction):** use the existing hosted PostgreSQL for development and automated tests; do not install Docker or local PostgreSQL; do not create another database; tag test records with a unique test-run identifier; clean up only the current run's records; never truncate tables, reset the database or delete existing development data; keep Prisma and the stack unchanged; review and clean test data separately before public launch.

Implemented: each `vitest run` gets an 8-character run ID, every test user's email ends in `@run-<id>.example.test`, and cleanup deletes only that domain. The old start-of-file wipe was removed. If a run crashes, its records stay until reviewed.

Open question: CI still uses a throwaway Postgres container on GitHub's runner (nothing is installed or created on your side, and it passed). Switching CI to the hosted database would need a GitHub secret and would write test rows from every push. Not changed.

Changes to the earlier PROPOSED table (section 13): #1 accepted; #4 accepted (decision 8); #7 amended (Cookie headers are allowed; other sensitive headers, sensitive query parameters and URL credentials must still use a {{variable}}; saved Cookie values are stored unencrypted); #10 done in Phase 3; #12 replaced by the test-data rules above. Still open: #2 duplicate names, #3 the count limits (50 collections, 200 folders, 500 requests, depth 5), #5 moving rules, #6 ordering, #8 request config shape, #9 same-collection integrity method, #11 account features (password reset, email verification, account deletion).

## 15. Phase 3 verification — 2026-11-27

Result: format, lint, type-check, production build, 160 server tests (against the real dev database, 394 seconds) and 48 client tests all pass. The dev database tables were empty afterwards, so the run-scoped cleanup works.

**Known intermittent problem:** the server test `requests.test.ts > deletes a request` hung in 2 of 5 full runs (once for about 5 minutes, once until the 30-second test timeout). It passed every time it was run alone or in a smaller group, and the last full run passed. The 5-minute length matches an operating-system network timeout, so the likely cause is a database connection dying silently. Nothing proves that. As a precaution the database pool now has connection (15 s) and query (25 s) timeouts and TCP keep-alive, so a dead connection should fail in seconds instead of hanging. If the stall returns, treat it as unresolved and investigate.

- Client: 48 tests (validation rules, both row editors, JSON/text/form body editor with Format JSON, timeout, server messages on the exact row, unsaved-changes prompt, create/edit/delete/duplicate, reload shows saved configuration). Stable across three runs. Lint, format, type-check and build pass.
- Router changed to a data router (route table in `client/src/app/App.tsx`) so the unsaved-changes prompt can block in-app navigation.

**Not verified:**

- No real-browser click-through, and no keyboard-only or screen-reader testing of tabs and row editors. Tabs do not yet support arrow-key navigation.
- Sending requests is Phase 4; the editor does not send anything.
- CRUD p95 latency is not measured.

## 16. Phase 4 verification — 2026-11-27

Result: format, lint, type-check, production build, **513 server tests** (against the real dev database, 540 seconds) and 48 client tests all pass. No test data was left behind; the one remaining user is the user's own real account, which the run-scoped cleanup correctly left alone.

One earlier full run had 512 of 513: a single unexpected HTTP 500 in an authorization test. Two reruns of that file (33 of 33 each) did not reproduce it, and a later full run passed everything. The cause is unknown because the logger is silent under test; tests now print unexpected server errors to stderr so the next one explains itself. Treat as an unresolved one-off, probably a transient database connection problem.

What was built (server only; there is **no Send button yet**, see section 17):

- `POST /api/v1/workspaces/:workspaceId/executions` sends either a snapshot of the editor (`{ request }`) or a saved request (`{ requestId }`) and returns `outcome: "response"` or `outcome: "transport_error"`.
- A strict address policy (only public addresses), URL and port checks, DNS resolution and validation in a single step at connection time (no DNS rebinding gap), manual redirects (max 3) with a full check per hop, a 10 MB decompressed response cap, 30 s default and 60 s maximum overall deadline, 5 concurrent requests per user, cancellation when the browser disconnects, generic error messages, and an audit log line with host only.
- Master switch `EXECUTION_ENABLED`: on by default in development and test, **off in production** unless set.
- Threat model, residual risks and the release gate: `docs/threat-model-execution.md`.

Verified by running the code: about 260 tests for the address policy, URL checks and HTTP client (including TLS verification with a certificate generated at test time, a 50 MB compression bomb, a redirect to an internal server that is never contacted, and a DNS answer that changes between lookups), request preparation, response decoding, the concurrency limiter, log redaction, and the API itself (two-user checks, strict-policy blocking through the real endpoint, cancellation, limits, the off switch). All tests use servers on this machine; no real third-party host was contacted.

**Not verified:**

- Nothing was tested on a deployed system, on Linux, or against the real internet (by design).
- No independent security review has happened. Do not turn execution on for a public server (threat model section 7).
- Network-level egress restrictions do not exist (decision 11 deferred them); the application is the only protection.
- No browser UI for sending requests yet.

## 17. Open items after Phase 4

- **UI:** the Send button and result panel were built in Phase 5 (section 19).
- **Phase 4 defaults to review (PROPOSED):** blocked port list, 50 concurrent requests server-wide, 60 requests per minute per user, HTTP 200 for "no answer" results (architecture suggested 502/504), bodies refused on GET/HEAD, HTTPS to HTTP redirects allowed. See threat model section 5.
- **Cookie header storage** is still plaintext. A proposal was made in the Phase 3 review; waiting for the user's decision.
- **Intermittent test stall** ("deletes a request"): not reproduced in 5 full runs since the database timeouts were added (one of those runs had a single unrelated one-off 500 that also did not reproduce). See section 15.

## 18. Hardening round before Phase 5 — 2026-11-27

Result: format, lint, type-check and production build pass. **704 server tests** passed in 838 seconds against the real dev database (one clean full run, after an earlier run found one test that described behaviour this round deliberately changed). **48 client tests** passed. The dev database had no leftover test data afterwards; the one remaining user is the user's own account. Not verified: nothing was tested on a deployed system, on Linux, or against the real internet.

### Findings and status

| # | Finding | Status |
| --- | --- | --- |
| 1 | Cookie, Authorization and API-key header values were stored and returned as plain text | **Fixed.** AES-256-GCM, IV, tag and key version stored; masked in every API response; decrypted only in memory just before sending. `docs/secrets-management.md` |
| 2 | Existing plain-text credentials needed a safe path | **Fixed.** `npm run secrets:migrate -w server` (report only by default, `--apply` to convert, verified before and after, restores on failure). Run against the development database: 0 saved requests, nothing to convert |
| 3 | Behaviour when encryption is not configured | **Fixed.** The server refuses to start without a valid `ENCRYPTION_KEY` in every environment and never prints the key. Shown by starting it with a missing and a malformed key |
| 4 | Masked values must survive editing | **Fixed.** A stored secret is kept by its own id, so deleting, reordering or renaming rows cannot attach the wrong secret; forged ids from other requests or users are refused |
| 5 | Redaction for logs, errors, history, exports | **Partly done.** Logs and errors verified. `shared/redaction.ts` exists for history and exports, which do not exist yet: **Phase 5 history must use it** |
| 6 | Limits not configurable | **Fixed.** Concurrency, rate, response size, timeouts, redirects, ports and process count are validated settings with ceilings |
| 7 | Block list of ports | **Fixed.** Explicit allow list (80, 443, 8080, 8443) plus 38 always-blocked ports |
| 8 | Limits across several server processes | **Mitigated, not solved.** `EXECUTION_INSTANCE_COUNT` makes each process enforce its share. There is no shared counter. Documented in the threat model |
| 9 | Upstream status codes and transport errors | **Verified** with tests: 4xx/5xx preserved exactly; blocked, DNS, refused and timeout results are distinct and carry no status code |
| 10 | GET and HEAD bodies | **Verified**: refused, nothing sent |
| 11 | Credential headers `X-API-Key`, `X-Auth-Token`, `X-Access-Token` were forwarded across origins on a redirect | **Found and fixed** (a failing test came first) |
| 12 | DNS lookups ran on the 4-thread pool shared with password hashing and file access | **Found and fixed**: c-ares resolver with timeouts |
| 13 | A header named `__proto__` could act on the headers object | **Found and fixed** |
| 14 | My own SSRF tests would have been satisfied by the new port rule instead of the address rule | **Found and fixed**: the tests now allow the target port so the IP rules are what is tested |
| 15 | Memory under 50 concurrent 10 MB responses | **Documented, not fixed.** Rough worst case 1.5 to 2.5 GB (estimate, not measured); lower `EXECUTION_MAX_CONCURRENT_GLOBAL` on small servers |
| 16 | Intermittent "deletes a request" test stall | **Root cause not found.** See below |
| 17 | Test cleanup must stay run-scoped | **Verified**: only this run's records are deleted; the user's own account and collection survived every full run |
| 18 | CI result for `f999b83` and `dd62c51` | **Could not be read** (GitHub CLI not signed in, repository is private). Manual steps in the report |

### The intermittent test stall

Evidence so far: two stalls (one of about 5 minutes) in the 3 full runs before connection timeouts were added, and none in the 7 full runs since (counting the final one of this round); one of those 7 had a single unexplained one-off HTTP 500 in a different test. Instrumented runs showed no stuck queries or locks outside the deliberate ones, and the failing test passes alone. A stall of about 5 minutes matches an operating-system network timeout, so a silently dropped database connection is the leading, **unproven**, hypothesis. Unexpected server errors are now printed during tests so the next occurrence explains itself.

### Decisions made in this round (please review)

- The execution endpoint accepts `{ request, requestId }`: a snapshot of the editor plus the saved request it came from, so masked credentials can be matched to stored ones. Previously a snapshot and an id together were refused.
- Credentials in a URL or sensitive query parameter are still refused (header credentials are now encrypted instead of refused).
- Switched-off secret rows are stored encrypted too, and are not decrypted when sending.
- A request that still has a plain-text credential shows the mask with **no id**; saving it back unchanged is refused so the real value is never overwritten. Sending it works (the stored value is used).
- Ports not on the allow list are refused before any DNS lookup, and listing an always-blocked port in configuration is a startup error.
- Tests use a throwaway encryption key per run and never the key in `server/.env`.
- `server/.env` received a newly generated `ENCRYPTION_KEY` (value never displayed).

### Remaining

- Back up `ENCRYPTION_KEY`. If it is lost, saved credentials cannot be recovered.
- Key rotation of stored data is not automated (settings and service support it).
- The UI does not yet know about masked credentials (contract in `docs/secrets-management.md` section 4).
- Environment secrets (Phase 6) are prepared (separate encryption purpose) but not built.
- Committed and pushed on 2026-11-27 with the user's approval. The user's own UI redesign files were not touched by this round (verified by content hash) and were committed separately after the user confirmed the redesign was done.

## 19. Phase 5 — response viewer and sanitized history — 2026-11-27

**Verified (partly).** Checks run, with their actual results:

- Server history tests: 20 passed. Client tests: 77 passed (were 48). Lint, Prettier check, TypeScript and the client production build: clean.
- **One full server run:** 712 passed, 4 failed, 12 skipped (728 total, 873 s). All 4 failures were test setup (registration returned HTTP 500), caused by `P2028` "Unable to start a transaction in the given time" from the hosted database. The 12 skipped tests are the ones in `folders.test.ts`, whose setup hit the same error. Those two files (`folders.test.ts`, `execution.test.ts`) were rerun alone: 48 passed. **A single clean full run was not obtained**; the rest of the suite passed in the run that had the errors.
- **CI (user-confirmed from a screenshot, 2026-11-27):** the GitHub Actions run for commit 8b5d029 (run #7) passed every step: format check, lint, typecheck, migrations, the full test suite (44 s, local Postgres container) and build. This is the clean full run the local database could not give. The run showed 1 warning annotation that was not read.
- Not checked: a real browser.

### What was built

- **Server:** `RequestRun` table (migration `20261127030000_request_runs`, applied to the development database; CHECK constraints and RLS like the other tables). `history` module: list (newest first, keyset pagination, 50 per page, 100 at most), delete one entry, clear. Every completed run (an answer or a transport error) is recorded after the outbound slot is released, best effort: if saving fails, the user still gets the response and the failure is logged without details.
- **What a history row holds:** method, saved-request id and name (the name as it was then), URL as origin and path only, outcome, status code, duration, response size, truncated flag, error code, redirect count, time. There is **no column** for headers, bodies or query strings, so none can be stored by mistake (a test checks the column list).
- **Client:** Send button (and Ctrl+Enter) in the request editor; Cancel while running (the server then stops its outbound call too); response panel with status badge (number, text and a word, never colour alone), time, size, Body (Pretty/Raw for JSON, Copy with a confirmation), Headers table, redirects, a truncation notice, a binary notice, and a separate "No response received" banner for transport errors; a History page (`/history`, link in the header) with Load more, delete one and Clear with confirmation. Stored credentials are shown as a hidden read-only field with "Stored securely" and a Replace button (contract in `docs/secrets-management.md` section 4).
- Response bodies are only ever rendered as plain text (a test sends HTML with a script and an image and checks nothing is created).

### Decisions made in this round (PROPOSED, please review)

| # | Decision | Reason |
| --- | --- | --- |
| 1 | History shows a user only **their own** runs, even inside a shared workspace | Safer default; workspaces have one member today. Easy to widen later |
| 2 | Retention: newest **500** runs per user per workspace and **30 days**, deleted when a new run is saved (`HISTORY_MAX_PER_USER`, `HISTORY_RETENTION_DAYS`, ceilings 5000 and 365) | Keeps the table small without a background job |
| 3 | The URL is kept as **origin and path only** | Query strings are where API keys usually are. A secret placed in the *path* cannot be detected; the user can delete entries |
| 4 | Only requests that were actually sent are recorded. Refused ones (invalid input, unknown request, rate limited, execution off) are not | They never reached the network |
| 5 | Deleting a saved request keeps its history entries (name kept, link removed). Deleting a user deletes their history | Matches the "record of what was sent" purpose |
| 6 | A blank name does not block **Send** (it still blocks saving) | A scratch request needs no name |
| 7 | Bodies over 1 MB are not pretty-printed, and at most 500 000 characters are drawn; Copy copies everything | Keeps the page responsive |
| 8 | Response headers are shown to the user who sent the request, never stored | History keeps no headers at all |

### Remaining

- Not checked in a real browser (tests run in jsdom). Visual review, small screens and dark theme are still open.
- A credential the user **types** into a header value is visible as text until it is saved (then it is masked). A hidden-while-typing field was not added.
- Variables and environments are Phase 6: `{{variables}}` in a URL are not replaced yet, so such a request is reported by the server.
- Response cookies are shown only as the `Set-Cookie` headers; there is no separate cookie view.
- **Database wait errors in tests are recurring:** the same `P2028` registration failure hit 4 tests in the full run, and probably the 2 failed setups in the first history run. Suspects (unproven): the hosted database being slow at that moment, or too many connections when test files run in parallel (the development app was also open on the same database). Not investigated further. If it keeps happening, look at the pool size and the transaction wait time (10 s) in `infrastructure/database/prisma.ts`.
- The first run of the new server history tests had 2 tests fail in test setup (registration returned an unexpected status; the number was not printed). The same tests passed on the next run and in the full run. Cause not found; the setup message now includes the status so a repeat explains itself.

## 20. Phase 6 — environments, variables and encrypted secrets — 2026-11-27

**Verified (partly).** Checks run, with their actual results:

- Server: environments API 23 tests, execution with environments 13 tests, variable substitution 13 new unit tests, all passed. Regression run of the existing execution tests (`execution`, `execution-secrets`, `execution-limits`) and `history`: 82 passed (4 files, 462 s).
- Client: 99 tests passed (77 before). Lint, Prettier check, TypeScript and both production builds: clean.
- **The full server suite was not run locally** (the user asked that it not be run often); CI runs it on push.
- Not checked: a real browser, and CI for this commit.

### What was built

- **Server:** `Environment` and `EnvironmentVariable` tables (migration `20261127040000_environments`, applied to the development database). Database rules: environment names unique per workspace ignoring case; variable names `[A-Za-z_][A-Za-z0-9_.-]{0,99}`; values at most 4096 characters; a secret has an empty readable value and an envelope, a plain variable has no envelope (so a secret cannot be stored as text); RLS. `environments` module: list, create, read, rename/replace variables, delete, all inside the verified workspace. Secrets use the existing AES-256-GCM service with the `environment-variable` purpose.
- **Substitution:** `POST /executions` accepts an optional `environmentId`. `{{name}}` is filled in URL, query parameters, header values and every body type, in one pass (a value that looks like `{{other}}` is not expanded again). Header **names** are never filled. The result is validated afterwards exactly like typed text (line breaks in a header, credentials in the URL, private destinations are still refused). Unknown names give a 422 naming the variables and the environment, and nothing is sent. Secrets are decrypted only after an execution slot is held.
- **History and logs:** history stores the URL with **secret variables left as their `{{name}}`** (never the value); the audit log hides even the host when a secret is part of the URL.
- **Client:** Environments page (list, create) and an editor (variables table, "Secret" checkbox, hidden entry, "Stored securely" + Replace, rename, delete with confirmation, unsaved-changes prompt); an environment selector in the request editor (remembered per workspace in this browser), a "Resolves to" line (secrets shown as the mask), warnings for variables the environment does not define, and the chosen environment is sent with Send.

### Decisions made in this round (PROPOSED, please review)

| # | Decision | Reason |
| --- | --- | --- |
| 1 | A secret variable can be replaced or deleted but **never revealed**, and a stored secret cannot be switched to a visible variable | Matches the architecture ("masked; reveal only through an approved feature") |
| 2 | Limits: 20 environments per workspace, 100 variables per environment, 4096 characters per value | Keeps the editor and the request size small |
| 3 | Environment names are unique per workspace, ignoring case (a clash is HTTP 409) | The selector would be ambiguous otherwise |
| 4 | Saving variables replaces the whole list; a variable's id keeps its stored secret | Same rule as header secrets (`docs/secrets-management.md` section 4) |
| 5 | Variable values are put into a URL **as they are**, not percent-encoded | A `baseUrl` must stay a URL. Values in query parameters and form fields are encoded by the normal rules |
| 6 | No fallback: with no environment selected, `{{name}}` is an error, never left as text and never taken from another environment | Architecture section 10.1 |
| 7 | Deleting an environment does not touch saved requests; a request that used it simply asks for an environment again | Requests do not point at environments |
| 8 | The selected environment is remembered in the browser only (localStorage), not stored per user on the server | No extra table; the server checks the id on every send anyway |

### Remaining

- Not checked in a real browser (jsdom only).
- **Key rotation** of stored environment secrets is not automated (the service supports it; same as header secrets).
- A secret **inside the host name** is sent but then not logged (host is hidden); a secret in the URL path is hidden from history by its name. A secret the *other server echoes back* appears in the response the user sees (that is the user's own data) and is never stored.
- Variables are not supported in the **Params tab keys of disabled rows**, in header **names**, or inside OpenAPI imports (not built yet).
- Environments cannot be duplicated or exported (exports must never include secrets; not built).
- Collection-level and global variables, and request-to-request chaining, are out of scope.

## 21. Phase 7 — OpenAPI 3.1 import, revisions and export — 2026-11-27

**Verified (partly).** Checks run, with their actual results:

- Server: 64 tests passed in the final run (37 engine unit tests, 27 API tests with the database: authorization between two users, limits, simultaneous imports, export round trip in JSON and YAML, file names, database constraints). A first run had 1 failure (a `__proto__` key was lost in the database round trip); it led to decision 7 below.
- Client: the new documentation feature has 18 tests, and the whole client suite passed (152 tests, which includes the user's own new tests). Lint, Prettier check, TypeScript and both production builds: clean.
- **The full server suite was not run locally** (the user asked that it not be run often); CI runs it on push.
- Not checked: a real browser, and CI for this commit.

### What was built

- **Libraries (approved by the user):** `yaml` (parses YAML), `ajv` 8 (JSON Schema 2020-12 validation) and `@apidevtools/openapi-schemas` (the official OpenAPI 3.1 JSON Schema as data). No other dependency.
- **Server:** `DocumentationProject` and `SpecRevision` tables (migration `20261127050000_documentation`, applied to the development database; CHECK constraints: version at least 1, `openapiVersion` 3.1.x, size 1 byte to 2 MB, title at most 500 characters, the document is a JSON object; RLS). `documentation` module: list, create (empty or with a first document), rename, delete, **check** (preview), **import revision**, read a revision's endpoints, **export** JSON or YAML. Revisions are immutable and numbered per project.
- **The import engine** (`openapi/`): reads JSON or YAML with limits (2 MB, 100 levels deep, 300 000 values, 50 YAML aliases, repeated keys refused, plain YAML 1.2 types only), validates against the official schema, then runs extra checks (duplicate `operationId`, path parameters that do not match the path, references that go nowhere, security requirements without a scheme). The report has errors (block the import), warnings (do not), "kept but not interpreted" items (external references, webhooks, callbacks, links, reusable path items, a custom JSON Schema dialect) and counts. **Nothing in a document is discarded**: the stored document is the parsed document as written.
- **Security:** nothing is executed or fetched (external `$ref` is reported and never contacted, a test points one at a local address); a `__proto__` field is refused; the stored copy is plain JSON; the check and import endpoints are limited to 30 per user per minute and a body over 3 MB is a 413; the server validates again at save time and never trusts the preview; export validates the revision again and contains only the stored document; file names are built from letters, digits and dashes only.
- **Client** (new files only, in `client/src/features/documentation/`): a projects page and a project page with revisions, endpoints of the chosen revision, paste or file upload, **Check document** and a report, an explicit confirm button that stays disabled until the checked text is valid (a changed text needs a new check), export links for JSON and YAML per revision, rename and delete with confirmation. Everything from a document is shown as plain text.

### Not linked into the app yet (action needed)

**Commit status:** the backend was committed and pushed first at the user's request. The client files in `client/src/features/documentation/` are written and tested but **not committed yet** (the user has many uncommitted client edits of their own).

The user is changing the client shell in parallel (`App.tsx`, `AppShell.tsx` and shared components were modified by the user and not by this phase), so those files were **not touched**. To finish: add `...documentationRoutes` (exported from `features/documentation`) to the routes inside the app shell in `App.tsx`, and a link to `/documentation` in the navigation.

### Decisions made in this round (PROPOSED, please review)

| # | Decision | Reason |
| --- | --- | --- |
| 1 | The stored document is the source of truth (already decided in section 14, #5) and is stored whole | Nothing is silently dropped |
| 2 | Limits: 2 MB per document, 10 projects per workspace, 20 revisions per project | Bounds storage (worst case about 400 MB per workspace) |
| 3 | A document is imported only if it has no errors; warnings and "kept but not interpreted" items do not block | Real-world documents are rarely perfect; they are reported, not hidden |
| 4 | Only OpenAPI **3.1.x** is accepted; 3.0 and Swagger 2 get a clear "convert to 3.1" error | The PRD targets 3.1 |
| 5 | Path-parameter mismatches and unresolved references are **warnings**, not errors | Many valid-looking documents break these rules |
| 6 | Revisions cannot be edited or deleted one by one; delete the project to remove them | Keeps history immutable; a delete-one-revision feature can follow |
| 7 | A `__proto__` field is refused | It behaves differently in different libraries; found by a test that lost it in the database round trip |
| 8 | Project names are not unique | Same as collections (section 14, open item #2) |

### Remaining

- **Schema Objects are not validated deeply.** The official schema only requires a Schema Object to be an object or a boolean, and the library's dynamic reference to the JSON Schema dialect does not work in Ajv (references were redirected, see `openapi/validate.ts`). Formats such as `uri` are not checked either.
- Phase 8 (Scalar rendering) and a visual endpoint editor are not built. The UI lists endpoints but does not render documentation.
- A very large document is parsed on the server's single thread (up to 2 MB: well under a second in tests); the per-user limit is the only protection against many at once.
- A document may contain a secret in an example value; the import report does not look for that.
- Not checked in a real browser (jsdom only), and CI for this commit has not been seen.

## 22. Phase 8 (backend) — declarative assertions and the test endpoint — 2026-11-27

**Verified (partly).** Checks run, with their actual results:

- Server: 46 unit tests (path parser and evaluator) and 42 database-backed API tests (saving, 22 refusal cases, authorization between two users, real test runs against a local target, database constraints) passed. Regression run of the existing `requests` tests, since a second router is mounted under `/requests`: 56 passed. ESLint, Prettier and TypeScript: clean.
- **The full server suite was not run locally** (the user asked that it not be run often); CI runs it on push.
- Not checked: CI for this commit.

### What was built

- **Database:** `TestAssertion` table (migration `20261127060000_assertions`, applied to the development database). A CHECK constraint is the allow-list: only the five type and operator combinations below, with the right kind of value, can be stored (a status must be a number, a text at most 1000 characters, a path or header name is required where needed, and so on). Deleted with its saved request; RLS on.
- **Assertion kinds** (data only, no code anywhere): `status` (equals, notEquals), `duration` (lessThan, in milliseconds), `bodyContains` (contains, notContains), `jsonPath` (equals, notEquals, exists, notExists) and `header` (equals, contains, exists, notExists). At most 50 per request. Anything else, including an unknown type, an extra field, a regular expression or a script, is refused with HTTP 400 and nothing is changed.
- **A tiny JSON path** (`json-path.ts`): `$`, `.name`, `['name']`, `[0]`. No wildcards, filters, slices, unions or `..`: a path names exactly one place, so it cannot loop or compute. Lookups follow **own** properties only, so `$.__proto__` or `$.constructor` can never reach a prototype. A path is checked when saved and again when evaluated.
- **The evaluator** (`evaluate.ts`): fixed comparisons over the response the execution pipeline returned. Values are compared strictly (the number 7 is not the text "7"). A body that is binary, not JSON or cut at the size limit gives **error** (cannot be checked) instead of a false pass or fail. If no response came back (blocked, timeout), every enabled assertion **fails** and says why; switched-off ones are **skipped**. Messages are short: a long or structured response value is described, not copied, and a credential header (such as Set-Cookie) is never repeated.
- **Endpoints** (under `/api/v1/workspaces/:workspaceId/requests/:requestId`): `GET /assertions`, `PUT /assertions` (replaces the whole list) and `POST /test` (optional `environmentId`). A test sends the **saved** request through the same secured execution service as any send (destination checks, limits, secrets, environment variables, sanitized history), then evaluates. It needs at least one switched-on assertion and is limited per user like sending.
- **Authorization:** everything is looked up inside the verified workspace; another user's request gives the same 404 whether asked through their workspace or yours, and nothing is sent on a refused call (tests check this).

### Decisions made in this round (PROPOSED, please review)

| # | Decision | Reason |
| --- | --- | --- |
| 1 | The test endpoint runs the **saved** request, not the editor's unsaved copy | Assertions belong to a saved request; keeps the test repeatable |
| 2 | Result statuses: passed, failed, error (could not check), skipped (switched off) | Separates "the API is wrong" from "the check could not run" |
| 3 | With no response at all, every enabled assertion fails with the reason | A test that could not run must not look green |
| 4 | A JSON body is parsed even if the server labelled it as text | Many APIs mislabel JSON; a parse failure is reported as an error |
| 5 | Expected values are plain text in the database (not encrypted) | They are comparison values, not credentials. Do not put a secret in one |
| 6 | Duplicating a request does not copy its assertions | Not built; easy to add |
| 7 | Test runs appear in history like any send; pass/fail counts are not stored | History has no column for them (see Remaining) |

### Remaining

- **No UI yet** (the assertion editor and a results view). The user is changing the client in parallel, so client work waits for their go-ahead.
- Pass/fail summaries are not stored; there is no "last test result" per request and no test history.
- Assertions cannot use `{{variables}}` in expected values.
- No "run every test in a collection" endpoint (the MVP has no test suites).
- A 10 MB JSON body is parsed on the server's single thread when a JSON assertion runs (the per-user rate limit and execution limits apply).
- CI for this commit has not been seen.

## 23. UI alignment with the PRD and design — approved plan, 2026-11-27

The owner approved this plan after a review of the target mockup against `docs/prd.md`, `docs/design.md` and `docs/architecture.md`. The approved design lives in `docs/design.md` (sections 19–27). `docs/UIdesign.md` is kept with a "superseded" banner. **Nothing is committed.**

| Step | Work | Status |
| --- | --- | --- |
| 1 | Consolidate the approved design into `docs/design.md`; banner on `UIdesign.md`; update this file and `memory.md` | Done (documents only) |
| 2 | Remove unapproved UI (Info tab, Base URL row, cookie "show value"); server-side redaction of sensitive response headers with regression tests | Done and tested (see Progress) |
| 3 | Move and up/down reorder for requests and folders, using the existing PATCH endpoints | Done and tested |
| 4 | Auth tab as a helper over existing headers and parameters (no `auth` API field) | Done and tested |
| 5 | Request tabs: maximum 8, in-memory state, browser storage of open request ids and the active tab only | Done and tested |
| 6 | Final requirement, security and regression verification | Done for automated checks; **no real-browser check** |

Fixed rules for this work: Cookies tab was **Proposed** (approved 2026-11-28); drag and drop is a future enhancement; folders are **not** moved across collections; unsaved credentials and response data are **never** written to browser storage; no backend contract is changed without approval; nothing is committed or pushed without approval.

### Progress (what was verified, and how)

- **Redaction (server).** `modules/execution/response-headers.ts`, applied inside `execute()` so every consumer is covered. `Set-Cookie` keeps its name and attributes and loses only the value; other credential headers lose the whole value. Tests: `response-headers.test.ts` (unit) and `response-redaction.test.ts` (through the real endpoints: direct send, saved request, redirect hop, malformed cookies, the assertions test endpoint, history, logs, and our own response headers). Switching the redaction off made 6 of the 10 integration tests fail, so they do detect a leak. Execution and assertions suites: 14 files, 259 tests passed.
- **Move and reorder.** Client dialog and menus, `planReorder` renumbers siblings, one PATCH per changed sibling. Server tests added for sort-order-only PATCH on requests and folders; `requests.test.ts` and `folders.test.ts` passed (39 tests); the existing tests in them already cover moves, loops, depth limits and cross-collection rules. A schema-validation failure returns 400, not 422.
- **Auth helper.** `auth-helper.ts` and `AuthEditor.tsx`. Tests assert no `auth` key is ever sent, stored credentials are never shown and never copied, and typed API keys are accepted only where the server protects them.
- **Request tabs.** `requests/tabs/`. Tests cover opening, the 8-tab limit, state kept per tab, the Save/Discard/Cancel question, drafts, sign-out and reload warnings, restore from ids, hostile storage, and that no secret, edit or response reaches any browser storage.
- **Client suite:** 277 tests pass; Prettier, ESLint, type-check and the production build pass.

### Effects on other work (please read)

- **Assertions (other work stream).** Because redaction happens in `execute()`, the assertions test endpoint now sees redacted credential headers. A header assertion can still check presence (and a cookie's name or attributes such as `HttpOnly`) but cannot compare a credential's value. The assertions tests still pass (259 across execution and assertions).
- **Old behavior removed on purpose:** the "leave this page?" prompt when moving between requests (tabs keep their edits instead), the cookie "show value" button, the Info tab, and the Base URL row.

### Open gaps (need approval before backend work)

See `docs/design.md` section 26: a structured `auth` field, moving a folder to another collection, an atomic reorder call, parameter types, response timing breakdown, editable account settings, notifications, and the assertion editor and results view.

### Not verified

No real-browser check was done (layout, focus, drawer, tab strip at narrow widths). The Documentation screens are not started in the client.

## 24. Security review of the backend of Phases 5 to 8 — 2026-11-27

### Method

Read the new modules (history, environments, documentation, assertions) and the changes to execution with an attacker's eye, wrote a hostile-input measurement for the OpenAPI importer (the one place that accepts large untrusted text), and checked what the logs would contain when the database rejects a row.

### Findings

| # | Finding | Severity | Status |
| --- | --- | --- | --- |
| 1 | **A signed-in user could freeze the whole server with one request.** A 2 MB OpenAPI document made of tiny invalid operations took **6.3 seconds** to validate, on the one thread that serves every user. The check and import endpoints allow 30 requests a minute per user, so one account could keep the server frozen. A first fix (stop at the first error) did not help: the cost is in how the validator treats each invalid item, and a hostile document can hide such items in many places | High | **Fixed.** All parsing and validation of an uploaded document now runs in a **worker thread** with a 4 second time limit and a 512 MB memory limit. When a limit is hit the worker is stopped and the user gets a plain "too complex to check" error; the server keeps answering other requests (a test measures the main thread's heartbeat during a hostile upload). Documents are checked one at a time, up to 10 may wait, then the caller gets HTTP 429. The worker gets no secrets in its environment (only temp-folder variables) and never keeps the process alive. The compiled build was run once to confirm the production path |
| 2 | **Database errors could write plain values into the logs.** When Postgres rejects a row it puts every value of the row in the error ("Failing row contains (...)"), and the Prisma error keeps it in `meta` and `cause`. The error handler logged the whole error, so a failed insert could copy a plain environment variable, a request configuration or a whole OpenAPI document into the logs. Shown with a real constraint violation | Medium (needs an insert that already passed validation to fail, such as a race or a bug) | **Fixed.** Logs now use an allow-list for errors: kind, message, code and stack, plus the table name. Everything else is dropped. A test shows the raw error does carry the value and the logged form does not |
| 3 | History, environments, assertions and documentation: authorization, mass assignment, limits, secrets and output | — | **Checked, no problem found.** Every query is scoped by the workspace from the verified session; unknown fields are refused (strict schemas); lists are bounded; secrets are encrypted, masked and never logged; downloads are attachments with safe names and `nosniff`; all text from documents and responses is shown as text only |

### Residual risks (not fixed)

- The test endpoint has its own per-user rate limit next to the one for sending, so one user can make up to twice the configured number of requests a minute. The number running at once is still limited by the shared concurrency limit.
- Storage is limited per workspace (10 projects of 20 revisions of up to 2 MB) but not per account: there is no limit on how many accounts someone can register. Abuse controls for new accounts are already a release-gate item.
- Encrypted secrets are bound to their purpose, not to the row they are in: someone who could write to the database could move an encrypted value between rows. That is outside the threat model.
- Only one document is checked at a time on one server process.
- The importer does not look for secrets inside example values of a document.

### Verified

- Server: the documentation module passed 70 tests (49 of them for the importer and its worker, including the hostile-document and heartbeat tests) and the logging module 11 tests (including the real database error); after the last small worker edits the worker tests (6) and 13 API tests that use it were run again and passed. ESLint, Prettier and TypeScript: clean. The compiled build's worker was run once.
- The full server suite was not run locally (the user asked that it not be run often); CI runs it on push.
- Not checked: CI for the earlier pushes, and a real browser.

## 25. FR-07 authentication helper, backend — built and tested, not committed (2026-11-28)

The user chose "07 next" from the backend gaps. Nothing here is committed. No database migration is needed (the setting lives inside the saved request's configuration JSON).

### Design (decided while building; PROPOSED until reviewed)

- A request's configuration gets one optional structured `auth` setting: `none`, `bearer` (token), `basic` (username and password), `apiKey` (in a header or in a query parameter, with a name and a value). Absent means none.
- Credentials (token, password, API key value) are **encrypted like header credentials**: stored with an empty readable value plus an envelope under a new purpose `request-auth`; the API returns the mask and a `secretId`; sending the pair back unchanged keeps the secret; a `secretId` is honoured only inside **that request's own** stored auth. A credential that is a `{{variable}}` reference, or empty, is stored as written.
- **Applied by the server when sending** (`prepareRequest`): Bearer becomes `Authorization: Bearer ...`, Basic becomes `Authorization: Basic <base64 of user:password>`, API key becomes a header or a query parameter. Credentials can come from environment variables. No `auth` setting is ever put into history (a query key is not recorded) or logs.
- **Conflicts are refused**, when saving and when sending: Bearer or Basic next to an enabled `Authorization` header, an API key whose header or parameter is already set, an API key header name that is not a valid header name, a Basic username with a colon, an empty credential, line breaks in a credential (also via a variable).
- **HTTPS rule (PRD FR-07):** credentials from the auth setting are only sent over `https://`, except to this machine (localhost, 127.x.x.x, ::1; in production those destinations are blocked anyway). A header typed by hand is not covered by this rule.
- **Redirects:** the HTTP client now takes `credentialHeaders`, the names of headers the auth setting added. They are dropped when a redirect leaves the origin, like Authorization. Before this, an API key in a header with a custom name **was forwarded to the redirect target** (a test shows it).

### Done

- Schema (`request-config.schema.ts`: `authSchema`, `storedAuthSchema`; the request config is still strict: unknown fields are refused), `SecretPurpose` `request-auth`, `modules/requests/request-auth.ts` (protect, expose, resolve for saved and for editor sends, conflict rules), wiring in `request-secrets.ts`, `requests.service.ts` and `requests/index.ts`, the application in `modules/execution/prepare-request.ts`, `credentialHeaders` in `infrastructure/http/safe-http-client.ts` and the one-line pass-through in `execution.service.ts`.
- Tests written and passing: `request-auth.test.ts` and `safe-http-client.credential-headers.test.ts` (27 together), `prepare-request.auth.test.ts` (22; the whole prepare-request group is 66). TypeScript passed after the last code edit. The earlier unit groups that touch this code (90) passed before the tests were added.

### Verified

- Server: 36 new database-backed API tests (`requests-auth.test.ts`: saving and masking each kind, keep/replace/remove by id, refusals including another request's and another user's id, sends of every kind with an environment secret, editor sends with a masked credential, the https rule, a custom API key header not reaching a redirect target, nothing in history or logs, a damaged secret, two users, the assertions test endpoint), plus 27 unit tests (auth handling, redirect behaviour) and 22 (request preparation). All passed.
- Regression run over the `requests`, `execution`, `assertions` and `infrastructure/http` folders: 790 tests, 788 passed; the 2 that failed were a 30 second timeout and a registration HTTP 500 in `execution-environments.test.ts` (the same hosted-database hiccup seen before), and that file passed 13 of 13 when rerun alone. The full server suite was not run locally; CI runs it on push.
- ESLint, Prettier and TypeScript: clean.

### Still open

- Ask the user before committing (see "Things to know" for the files shared with the other session).
- The client could move from its header-row Auth tab to the structured field (needs the user's approval; the tab keeps working unchanged until then).
- Not covered by the https rule: a credential typed by hand into a header. OAuth 2.0 is out of the MVP.

### Things to know

- `requests.test.ts` still has a test titled "refuses an auth block inside the config instead of silently storing it". It still passes (it sends the old plain-string form, which the new schema refuses), but its title is now misleading. It was **not edited** because that file also holds the other session's uncommitted changes. Fix its title once those are committed.
- `execution.service.ts` now has one line from this work (`credentialHeaders`) next to the other session's uncommitted redaction lines. When committing, stage only this work's lines (the same technique used for `docs/tasks.md`: build the staged file from the committed version plus these edits).
- The other session's client Auth tab builds the same thing from header and parameter rows and sends no `auth` field. It keeps working unchanged. When the user approves, the client can move to the structured field (it would then also remember the auth type).

## 26. Front end for the finished backend — 2026-11-28

### Done

- **Documentation screens are now part of the app.** The projects page and the project page (paste or upload, **Check document**, report, confirm, revisions, endpoints, export, rename, delete) were already written; they are now routed (`documentationRoutes` in `App.tsx`) and linked as "Documentation" in the main navigation. A test opens them from the real navigation.
- **Tests tab (FR-10) on every saved request** (`client/src/features/assertions/`). An assertion editor with the five kinds (status code, response time, body text, JSON value, response header) and their operators; values typed as text, number, true/false or null for JSON values; checks the same rules as the server before saving (ranges, path rules, header names, lengths) and shows the server's own messages on the exact row; "Save assertions" replaces the whole list; "Run tests" sends the **saved** request (with the chosen environment) and shows the summary, the response status and time, and one result per assertion with a word for each outcome (Passed, Failed, Could not check, Skipped), never colour alone. Run is disabled with a reason while there are unsaved assertions or no switched-on one. A draft request has no Tests tab. Enter inside a field no longer saves the whole request. Text from the other server is only ever shown as text.
- `apiPut` added to the shared API client (the one route that needs it).
- Existing tests adjusted for the new tab: the tab order now ends with **Tests** (`auth-tab.test.tsx`, `builder-layout.test.tsx`), and the duplicate test now waits for the second tab (it was a timing flake that also failed once on its own before this work).

### Verified

- Client: 313 tests pass in 20 files (35 for the assertions feature, 19 for documentation). ESLint, Prettier, TypeScript and the production build: clean. Nothing was checked in a real browser.

### Still open on the front end

- ~~Auth tab on the structured `auth` field~~ **Done** (below).
- ~~Scalar rendering~~ Replaced by an own viewer, approved by the user 2026-11-28 (section 27).
- A visual endpoint editor (FR-08 manual definitions) is not built, front or back.
- No real-browser check of anything above, including the tab strip with its new last tab.

### Auth tab on the structured field — 2026-11-28

The Auth tab no longer edits header and parameter rows. It edits the request's structured `auth` setting (backend: section 25): choose None, Bearer token, Basic or API key (in a header or a query parameter); credentials are typed hidden (with a Show checkbox) and, once saved, appear only as "Stored securely" with a Replace button; a `{{variable}}` can be used instead of a value. The tab remembers its type after saving. Rules shown before saving (the server enforces them too): Bearer or Basic next to an enabled Authorization header, an API key header or parameter that is also a row, a bad key name, a Basic username with a colon; an empty credential is only a warning (a draft may be unfinished). A note appears for a request that still has an Authorization header in Headers, and for an `http://` address to a remote host (the server sends these credentials only over `https://`; this machine is exempt). A stored credential goes out with Send as its mask and `secretId` together with the saved request id; a typed credential is never written to browser storage (tested). Replaced the old 660-line header-based helper and its tests with 35 new tests (21 for the helper rules, 14 for the tab in the editor); the "Name" field of an API key is labelled "Key name" so it does not clash with the request's own Name.

## 27. Documentation reference viewer — 2026-11-28

The user approved an own React viewer instead of Scalar (ADR-007 in `docs/architecture.md` section 11.5 records why). Scalar was checked first: a Vue application of about 52 MB with 25 packages of its own, a built-in request client (sending from the browser would bypass the server's protected sender), an AI chat and outside calls.

### Built (all in `client/src/features/documentation/`, no new dependency, no server change)

- `viewer/model/`: reads a stored document into plain data. `text.ts` (own-property reads, shortening, the only rule that makes an address a link), `refs.ts` (references inside the document only; external, missing and circular ones are reported, never loaded), `schema-view.ts` (bounded schema trees: depth, node and property limits, cycles become links, composition, enums, constraints, nullable in both styles), `examples.ts` (provided examples, or a sample made from the schema), `spec-view.ts` (overview, tags, operations, parameters, bodies, responses, security), `search.ts`.
- `viewer/components/` and `ReferencePage.tsx`: side list with search, overview, endpoint page, schema page, authentication page, previous and next endpoint, revision picker; the place is in the address (`?version=&view=&op=&schema=`). Reached from "Read" on every revision and "Read the full documentation" on the project page (route `documentation/:projectId/reference`). The page reads the revision through the existing export endpoint.

### Safety (what the tests prove)

- A specification with markup, scripts, event handlers, `javascript:` and `data:` addresses, forms, styles and markdown links in **every** text slot (titles, descriptions, tags, servers, paths, parameters, enums, examples, headers, schema names, security scheme names and URLs) is shown as text on the overview, an endpoint, a schema, the authentication page, the side list and the search results: no image, script, iframe, form, style or event handler is created, no address attribute holds a script address, only plain http(s) links are clickable, and `window.__pwned` stays unset.
- Nothing is fetched except the project and its document; an external `$ref` and an external example are reported and not loaded (checked with spies).
- No button or form that could send a request exists on an endpoint page.
- A source guard fails if viewer code uses a raw-HTML API, `fetch`, XMLHttpRequest, WebSocket, `window.open`, a location assignment, a script, image, iframe, form or similar element, or a style attribute. **Checked that it works:** with descriptions deliberately changed to raw HTML, 10 tests failed; the change was then reverted.
- Malformed documents (sections of the wrong type, entries that are not operations, unresolvable references, `__proto__` and `constructor` keys, 50 000-character fields, 20 000 levels of nesting, 5000+ endpoints, 3000 endpoints in the page) do not crash and say what was skipped.

### Verified

Client: 410 tests pass in 24 files (116 in the documentation folder, 97 of them new for the viewer). ESLint on the client, Prettier, TypeScript and the production build pass. Not checked in a real browser (layout, focus order and small screens are unverified).

### Reading layout (2026-11-28, second pass, approved by the user)

Property and parameter tables with expandable rows, a three-column layout with a sticky "On this page" list, a folding list on small screens, paths that break only after a slash, schema and examples kept apart, example labels (document or generated), JSON colouring shared with the response viewer (`lib/json-tokens.ts`), Copy, and "Show all N lines". New tests in `viewer/reading.test.tsx` (18) and one in `safety.test.tsx`. Client suite 444 passing; ESLint, Prettier, type-check and production build pass. Checked in real Chrome at 1920, 1440, 1100 and 390 pixels wide.

### Not done

- A visual endpoint editor (FR-08 manual definitions) is not built. Markdown in descriptions is shown as written, not formatted (a deliberate safety choice; a safe subset could be added later). Webhooks, callbacks and links are listed as not shown. No dark theme. The user is not yet asked to approve a commit.

## 28. UI refinement round — 2026-11-28 to 2026-11-30

Done at the user's request, all in `client/src` with no backend change and no new dependency. Verified: ESLint, Prettier, type-check, production build, client suite (26 files, 449 tests) and real Chrome at several sizes.

- **Environment and rows:** the environment card is "Variables in this request" and is hidden when no variables are used; Params and Headers rows are aligned, a switched-off row is muted and struck through, tab counts ignore blank and switched-off rows; the selector's empty choice reads "Set environment".
- **Response viewer:** summary chips, a Truncated badge, segmented Pretty and Raw, Copy, a taller body with a sticky line-number gutter, calmer JSON colours (shared tokenizer in `lib/json-tokens.ts`). The Cookies tab was approved on 2026-11-28 (names and attributes only).
- **Method colours** as in Postman (`MethodBadge`, `--color-method-*`), approved by the user.
- **History:** fixed columns and ellipsis for long addresses.
- **Documentation viewer, second pass:** property and parameter tables with expandable rows, three columns with "On this page", folding list on small screens, examples with Copy, "Show all" and origin labels (section 27). Sample file: `docs/samples/shop-api.openapi.yaml`.
- **Sidebar:** the search box was removed (the top bar searches); 196px wide; own icons for the main links with the open page coloured; folds to a 49px icon strip on wide screens; a round + beside the workspace name opens the New menu (also in the strip); the toggle icon is a framed panel like a chat app.
- **Fixes:** the page no longer scrolls past the footer (screen-reader-only text now sits inside the scrolling area), slim 6px brand-coloured scrollbars, the footer shows only the connection status.
- **Browser tests:** two specs were updated for the new sidebar.

### Still open

- Commit and push were approved on 2026-11-30 (this round and the other session's polish in one push).
- CI passed on 2026-11-30 (client 26 files / 449 tests, server 52 files / 1048 tests, 3m20s; one annotation warning not yet read). Browser tests are not in CI.
- Execution stays off in production until the threat-model checklist passes; key rotation is not automated.
- Not built: a visual endpoint editor (FR-08), password reset, email verification, account deletion, creating a second workspace (needs a server endpoint and approval).
- Owner decisions still open: the Proposed items in `design.md` section 25 and the gaps in section 26.
- Unused code left in place: `filterTree` and the tree's `searching` option.

## 29. Owner decisions on design.md sections 25 and 26 — 2026-11-30

The user approved the built Proposed features (global search, collection and folder pages, account menu, footer status, duplicate row, line numbers and JSON colours, the dashboard's open requests) and skipped the Settings shortcut list (built, left as it is). Of the backend gaps, two were approved and built, the rest were decided against for now.

- **Atomic reorder:** `PUT /folders/order` and `PUT /requests/order` (body: the collection, the folder or parent it sits in, and the full list of IDs). One transaction; the list must be exactly the items there now, otherwise nothing changes (409). Scoped by workspace through the collection. 11 server tests. Move up and Move down on the client use them.
- **Account and workspace settings:** `PUT /auth/password` (current password required, the new one at least 12 characters and different, every other session of the user ended, rate limited like sign-in) and `PATCH /workspaces/:id` (name, owner only). 15 server tests, 13 client tests and 3 browser tests. The Settings page has both forms.
- **Not done, decided:** moving folders across collections, request parameter types, timing breakdown, redaction beyond header names, server-side tabs, notifications.
- **Not done, needs a decision:** password reset and email verification (need an email service), account deletion (what happens to the data), a second workspace.
- Verified: ESLint, Prettier, type-check, client 459 tests; the related server test files (11 files, 154 tests) and the browser specs for reorder and Settings were run on their own (the full server suite runs in CI).

## 30. JSON colours and light/dark theme — 2026-11-30

- **JSON colouring:** seven colours instead of two (`lib/json-tokens.ts`, `--color-code-*`): keys indigo, strings green, numbers blue, true/false purple, null pink, brackets strong, commas and colons quiet. Used by the response viewer and the documentation examples; each colour has a light and a dark value.
- **Theme:** light, dark or follow the device (`lib/theme.ts`, `lib/useTheme.ts`, `components/ThemeToggle.tsx`, an Appearance section in Settings). Saved in `localStorage` and applied before the first paint (`client/public/theme-init.js`). Dark only remaps the tokens in `styles/index.css`.
- Verified: ESLint, Prettier, type-check, production build, client 29 files / 468 tests; 3 new browser tests (`e2e/tests/theme.spec.ts`: persists after reload and in a new tab, applied before the app starts, follows the device); screenshots of the request, settings, dashboard and search in both themes checked by eye. A tokenizer bug (lost escape backslashes) was caught by a new test.
- Not checked in dark: the documentation viewer and the environments and history pages were not looked at in a browser (they use the same tokens). The server was not touched.

## 31. Roadmap to a daily-use tool: phase 1, passing values between requests — 2026-12-01

The owner approved building the three additions in this order: (1) passing values between requests, (2) import from cURL and Postman, (3) a collection runner. Design in `design.md` section 28.

**Phase 1 — done, committed and pushed (2026-12-02).**

- Server: `config.extract` rows on a request (`requests/request-config.schema.ts`); `execution/extract-values.ts` reads the values; `environments.setVariableValues` saves them in one locked transaction and keeps every other variable (secrets untouched); the execution result carries `extractions`. The JSON path code moved to `shared/json-path.ts`.
- Client: a "Save values" tab, a notice in the response panel, and the environments are read again after a send.
- Verified: ESLint, Prettier, type-check; 28 new server tests (reading values, saving, secrets, limits, another workspace, validation); 11 new client tests (checked with a deliberate break); 1 new browser test (the row survives a reload).
- Not verified: a real send that saves a value in the browser. The safety rules refuse addresses on this machine, so that path is covered by the server tests only.
- Stray file: an unrelated `script.js` (411 KB, "cms-editor") appeared in the repo root on 2026-12-01 at 16:55; it is not part of this work, was not touched and must not be committed.

**Next:** phase 2, import from cURL and Postman.

**Phase 2a — import from cURL, done (2026-12-02).**

- Client only: `requests/import/curl.ts` (the reader), `components/ImportCurlDialog.tsx`, a menu item in both New menus, and `newDraft(target, seed)` so a draft can start with content. Design in `design.md` section 29.
- Verified: ESLint, Prettier, type-check, production build; reader tests (including hostile input and shell escapes that really reach the parser) and dialog tests; 2 browser tests in real Chrome (paste, import, the token is a hidden field, save, reload, "Stored securely"; a `file://` address is refused).
- Phase 1 was committed and pushed on 2026-12-02 (`6012778`, `461d2ef`). The related server tests then passed except one setup failure (a 500 while registering a test user) that passed on its own rerun.

**Next:** phase 2b, import a Postman collection (needs a server endpoint that creates the collection, folders and requests in one transaction).

**Phase 2b — import a Postman collection, done (2026-12-02).**

- Server: new module `modules/imports/` (`postman-converter.ts` reads the file; one transaction creates the collection, folders and requests with bulk inserts); `insertCollection` / `insertImportedFolders` (collections) and `insertImportedRequests` (requests) are the public entry points. No database migration.
- Client: `collections/components/ImportPostmanDialog.tsx` and a menu item in both + menus. Design in `design.md` section 30.
- Verified: ESLint, type-check and production build; Prettier (only the unrelated `script.js` is flagged); client 33 files / 541 tests; server tests for imports, collections and requests, 14 files / 268 tests (58 of them new); 13 browser tests across both imports and navigation, 2 of them new for Postman; both dialog screens looked at in Chrome. The full server suite was not run.
- Not verified: no file exported by a real Postman installation has been tried; the tests use files written to the published v2.0/v2.1 format.
- Possible follow-up (not approved): create an environment from the file's variables.

**Next:** phase 3, the collection runner (must respect the execution rate limits).

**Phase 3 — collection runner, done in the working tree, not committed (2026-12-02).**

- Client only: `features/runner/` (`run-sequence.ts` holds the rules; `pages/RunPage.tsx`), a "Run" button on collection and folder pages, `sendSavedRequest` (execution) and a cancellable `runTest` (assertions). No server or database change. Design in `design.md` section 31.
- Not verified: a passing run in a real browser. The test addresses do not exist and the safety rules refuse addresses on this machine, so passing runs and value passing are covered by the client tests (with a faked server) and the existing server tests.
- Seen, not changed: "Send" and "Run tests" each have their own per-minute counter of the same size, so together they allow twice the documented per-user rate. Review this under the release gate (`threat-model-execution.md` section 7).

## 32. Account features — 2026-12-02

**Built, committed and pushed to `main` (2026-12-02).** The full server and browser suites were stopped at the owner's request before the push; GitHub runs the server suite. Password reset, email confirmation and account deletion (`design.md` section 33).

- Database: migration `20261202120000_account_recovery` (a nullable `User.emailVerifiedAt` and the `AccountToken` table), **applied to the hosted development database**; no drift. A deployment applies it with `npm run db:migrate`.
- Server: `infrastructure/email/`, `modules/auth/account.*`, new settings in `.env.example`. Client: `features/auth/pages/AccountPages.tsx`, the confirmation bar, Settings sections.
- Also fixed two browser tests that were failing for their own reasons (an outdated method-colour expectation, and a timing race on a new tab).
- Not verified: real delivery through Resend (needs the owner's account, key and verified sender domain).
- Still open for launch: `TRUST_PROXY` (all users share one sign-in limit behind a proxy), and the release gate for sending (`threat-model-execution.md` section 7); this adds the email confirmation that item "abuse controls for new accounts" can rely on, but quotas are still undecided.

(Phase 3 of section 31, the collection runner, was committed and pushed on 2026-12-02: `6b251d7`.)

**Sending through Gmail — done, pushed to `main` (2026-12-07).** `EMAIL_PROVIDER=smtp` and `scripts/send-test-email.ts`; added `nodemailer` 10.6.1. Not verified: a real send through Gmail (needs the owner's app password).

- 2026-12-03: the owner ran `email:test` with Resend (test sender, to their own account address) and the message arrived. Not yet checked: the reset and confirmation links from real mail, sending to other people (needs a verified domain), and a real send through SMTP/Gmail.

- 2026-12-03: nodemailer sending is now tested end to end against a local test mail server (`mailer.smtp.test.ts`: upgrade to TLS before sign-in, delivery, wrong password). Empty email lines in `.env` count as unset.

- 2026-12-03: the Resend provider was removed at the owner’s request; earlier notes about it above are history. Real mail goes through SMTP (Gmail by default).
- 2026-12-07: the owner ran `email:test` with Gmail over SMTP and the message arrived. Still to check: the confirmation and reset links in the running app.
- 2026-12-07: the owner confirmed an address in the running app with a link received by Gmail. Still to check: the password reset link.

## 33. Two-step sign-in — 2026-12-07

**Built and tested in the working tree, not committed.** Emailed codes with backup codes (`design.md` section 34).

- Database: migration `20261207120000_two_step_sign_in` (`User.twoFactorEnabledAt`, `SignInChallenge`, `RecoveryCode`), additive, **applied to the hosted development database**; no drift.
- Server: `modules/auth/two-step.*`; sign-in split into checking the password and starting the session. Client: the code step on the sign-in page and a Settings section.
- Not verified: a code received through real Gmail.

**Confirmation required before using the app — 2026-12-07, working tree, not committed** (`design.md` section 35). New `middleware/require-verified-email.ts`, `/check-email` page. Browser tests now run with the rule on and confirm each account by its emailed link (`e2e/mail.ts`). The owner's local `server/.env` has `REQUIRE_VERIFIED_EMAIL=false` from earlier testing: it must be `true` (or removed) to see the rule locally.

**Built-in help — 2026-12-07, working tree, not committed** (`design.md` section 36). Type-check, lint and build only: at the owner's request **no tests were run** for it (its tests are written, in `features/help/help.test.tsx`), and the full browser suite was stopped after 17 passes. **Run the app tests and the full browser suite before deploying.**

**Sign-in and sign-up limits — 2026-12-07 (not committed).** Per inbox: one account with the plain address and one with a `+` (Gmail dots and `googlemail.com` count as the same inbox; other domains only the `+` part). Existing accounts are untouched; deleting one frees its place. Wrong passwords: 10 per email per 15 minutes from any address (`AUTH_ACCOUNT_RATE_LIMIT_MAX`), kept in memory. `TRUST_PROXY_HOPS` (default 0) **must be set on the live host** and checked from two networks; this closes the `TRUST_PROXY` item above. Migration `20261207130000_row_level_security_account_tables` switches on row-level security for the three account tables (the development database had done it automatically; another database might not).

**Free trial of sending for a public demo — 2026-12-09 (not committed).** The owner deployed to Render (free plan: no outbound mail, so `EMAIL_PROVIDER=none`) and wanted visitors to try Send safely. With `EXECUTION_TRIAL_ENABLED=true`, every account not in `EXECUTION_FULL_ACCESS_EMAILS` gets one window (15 minutes from its first request, 20 requests), only the approved test sites (`EXECUTION_TRIAL_HOSTS`), no redirects, and all trial accounts together share 500 requests per 24 hours. Counts live in the new table `ExecutionTrial` (migration `20261209120000_execution_trial`, applied to the hosted database; row-level security on), updated under one advisory lock. In production `EXECUTION_ENABLED=true` is now refused unless the trial is on. Server: `modules/execution/trial.ts` (rules), `trial.repository.ts`, `trial-gate.ts`, `shared/allow-lists.ts`, `accounts.emailOf`. Client: the runner stops a run on `TRIAL_ENDED`, `TRIAL_LIMIT` or `TRIAL_FULL`; one help line. Checks run: server type-check, lint and format; `allow-lists`, `trial` and `env` unit tests (45); `execution-trial.test.ts` (6, including five simultaneous requests and the daily limit); the existing `execution` and `execution-limits` files (51); client type-check, lint and the runner and help tests (45). Not run: the full server suite (CI runs it), browser tests. Threat model: `threat-model-execution.md` threats 25 and 26 and the decision in section 7. **Not yet deployed:** push to `main`, `live` and `devapi-server`, then set the Render settings (see memory).

**Email over HTTPS with Brevo — 2026-12-09 (not committed).** Render's free plan blocks the mail ports, so `EMAIL_PROVIDER=brevo` sends through Brevo's web API (`POST https://api.brevo.com/v3/smtp/email`, key in the `api-key` header) with the built-in `fetch`: no new package. Settings: `BREVO_API_KEY` and `EMAIL_FROM` (both required with `brevo`; the address must be a sender set up in Brevo). With a real mail provider, confirming the address is required by default, so the existing flow (confirmation link, password reset, two-step sign-in) works unchanged. `infrastructure/email/mailer.ts` (`createBrevoMailer`, `parseSender`); the key is redacted from logs; errors keep only a code of lowercase letters or the HTTP status, never the key, address or message; redirects are refused; 10 second limit. **Not verified: a real delivery** (needs the owner's Brevo account, key and sender). **Risk:** Brevo rewrites a free-mail sender such as `gmail.com` because it cannot be authenticated, so messages may reach spam or be refused; a domain the owner controls, authenticated in Brevo, avoids this. Checks run: type-check, lint, format, and the email and settings unit tests (51).
