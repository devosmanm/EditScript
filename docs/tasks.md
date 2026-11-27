**File:** `tasks.md`
**Document type:** Project backlog and progress tracker
**Version:** 1.0
**Status:** Phases 0, 1 and 2 implemented and verified locally; Phase 3 (request builder) not started
**Last updated:** 2026-11-26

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

- [ ]  Implement method and URL controls.
- [ ]  Implement query parameter and header editors.
- [ ]  Implement JSON/raw request body editor.
- [ ]  Implement client-side validation and unsaved-change handling.
- [ ]  Add environment selector placeholder/state.
- [ ]  Verify saved request configuration survives refresh.

## P5 — Phase 4: Secure execution engine

- [ ]  Design and test destination/IP validation.
- [ ]  Implement controlled DNS resolution and connection pinning.
- [ ]  Implement manual redirect handling and per-hop validation.
- [ ]  Add timeout, body-size, response-size and concurrency limits.
- [ ]  Normalize HTTP responses and transport errors.
- [ ]  Add SSRF, DNS rebinding, redirect and resource-limit regression tests.
- [ ]  Keep public execution disabled until security tests pass.

## P6 — Phase 5 onward

- [ ]  Response viewer and sanitized history.
- [ ]  Environments and encrypted secrets.
- [ ]  OpenAPI 3.1 document model, validation, import and export.
- [ ]  Self-hosted Scalar rendering.
- [ ]  Declarative assertion editor and evaluator.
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
- The planned stack is React/TypeScript, Express/TypeScript, PostgreSQL, Prisma, Zod, TanStack Query, OpenAPI 3.1 and self-hosted Scalar.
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
