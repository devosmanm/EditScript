**File:** `memory.md`
**Document type:** Durable project context and handoff notes
**Version:** 1.0
**Status:** Active project context
**Last updated:** 2026-11-26

# 1. Project identity

**Name:** DevAPI Studio
**Type:** Independent web application / portfolio engineering project
**Purpose:** Build a web-based API request testing, organization and documentation platform.

This project is separate from the user's Shopify/MOB work. It is intended as a practical full-stack engineering project and a learning vehicle.

# 2. Product vision

Provide one focused workspace where developers can:

- Compose and send HTTP requests.
- Inspect responses and transport errors.
- Save requests into collections and folders.
- Reuse environment variables and authentication settings.
- Document endpoints and API schemas.
- Import and export OpenAPI specifications.
- Run basic declarative assertions.
- Review sanitized request history.

# 3. Current stage — factual status

As of 2026-11-26:

- Requirements/SRS document has been created in Notion.
- System architecture and technical design has been created in Notion.
- The project documentation set is being organized into six working documents.
- The user has chosen a modular-by-feature implementation style.
- The user wants production-oriented conventions: separate feature modules, reusable utility functions, no repeated code, explicit imports/exports, centralized logging and centralized configuration.
- No repository setup, application implementation, database migration or deployed feature has been verified as completed.

Do not claim code has been built, tested or deployed until there is evidence in a later project update.

# 4. Canonical project documents

These documents are the project's working source of truth:

- `prd.md` — product requirements, MVP scope, functional/non-functional requirements and acceptance criteria.
- `architecture.md` — system boundaries, modules, data model, execution/security design, deployment and architecture decisions.
- `rules.md` — coding conventions, module/file structure, imports/exports, utilities, configuration, logging, validation, testing and security rules.
- `design.md` — information architecture, UI layout, interaction behavior, visual direction and accessibility.
- `tasks.md` — current backlog, milestone status, blockers and verified progress.
- `memory.md` — durable context, current state, important decisions and handoff notes.

If two documents conflict:

1. PRD defines product behavior and scope.
2. Architecture defines system design.
3. Rules defines implementation conventions.
4. Design defines UI/UX behavior and presentation.
5. Tasks records current execution state.
6. Memory summarizes context and links the other documents.

Update the authoritative document when a decision changes; do not leave contradictory copies in multiple files.

# 5. User's engineering preferences for this project

- Explain implementation step by step and at beginner-friendly depth without hiding important production details.
- Explain assumptions, edge cases, browser/platform behavior and trade-offs as they arise.
- Prefer understanding architecture and reasoning before copying code.
- Use practical examples and small verifiable milestones.
- Keep modules focused and avoid monolithic files.
- Reuse shared behavior where appropriate; avoid duplicate implementations and over-abstraction.
- Use explicit imports/exports and clear module public interfaces.
- Keep configuration centralized and validated.
- Use one centralized backend logger rather than scattered console statements.
- Include validation, error handling, security and tests as normal implementation work.
- Never invent progress; verify tests and tool writes before reporting completion.

# 6. Current proposed technology stack

| Layer | Technology | Role |
| --- | --- | --- |
| Frontend | React + TypeScript + Vite | Web application |
| Styling | Tailwind CSS | UI styling |
| Routing | React Router | Client navigation |
| Server state | TanStack Query | Backend data fetching/cache |
| Backend | Node.js + Express + TypeScript | Application API |
| Validation | Zod | Runtime validation |
| Database | PostgreSQL | Durable relational storage |
| ORM | Prisma | Typed database access/migrations |
| API contract | OpenAPI 3.1 | Portable API specification |
| Docs renderer | Own React viewer (ADR-007, accepted 2026-11-28) | Render API reference |
| Tests | Vitest + Supertest; Playwright later | Unit, integration and E2E tests |
| Editor | Textarea initially | Basic request body editor; Monaco/CodeMirror deferred |

These are the proposed baseline choices. Do not mark every ADR accepted until the user has reviewed the architecture.

# 7. Product and architecture constraints

- MVP is a modular monolith, not microservices.
- One repository with separate `client/`, `server/` and `docs/` directories.
- Feature/domain modules own their routes, schemas, services and data access.
- Shared utilities should be small, cohesive and genuinely reusable.
- PostgreSQL is the persistence layer; workspace scoping is part of the data ownership model.
- OpenAPI 3.1 is the documentation source of truth; our own reference viewer only renders it (no Try It, text only).
- Assertions are declarative; arbitrary server-side JavaScript execution is out of scope.
- No Redis, queue or microservice infrastructure in the first MVP.
- No paid software subscription is required for local MVP development; deployment/domain costs may arise later.

# 8. Critical security context

The outbound HTTP execution engine is the highest-risk component because it can become an SSRF proxy.

Before public exposure, it must have:

- HTTP/HTTPS-only scheme enforcement.
- IPv4 and IPv6 public destination validation.
- DNS resolution checks and connection pinning to mitigate rebinding.
- Redirects disabled by default or manually revalidated at every hop.
- Protection for loopback, private, link-local, reserved and cloud metadata destinations.
- Request/response size limits, timeouts, concurrency limits and rate limits.
- Safe response normalization and rendering.
- Tests for SSRF, redirect abuse, DNS rebinding and resource exhaustion.

Secrets must be encrypted at rest, decrypted only when required, and redacted from logs, history, exports and client responses.

Do not recommend exposing an unrestricted server-side fetch/proxy endpoint.

# 9. Agreed engineering organization

The user intends to follow these rules:

- Each feature is a separate module.
- Utility files contain reusable functions, not unrelated business logic.
- Avoid code repetition while avoiding premature abstractions.
- Use explicit imports and exports.
- Keep a single centralized logger/console abstraction.
- Keep configuration in a centralized config module.
- Follow production standards for naming, validation, errors, security and tests.

See `rules.md` for the detailed enforceable conventions and `architecture.md` for the directory layout and module boundaries.

# 10. Immediate next step

**Where the project is (2026-11-30):** backend Phases 0 to 8 and the front end for them are built, tested and pushed, including the own OpenAPI viewer (ADR-007) and a Playwright browser-test workspace in `e2e/`. A UI refinement round followed (`tasks.md` section 28). Read `tasks.md` sections 19 to 28 for real progress; the checklists above them are historical.

**Open, in order:**

1. CI is green (seen 2026-11-30, run of the push after `41da824`): format, lint, type-check, migrations, build, client 449 tests and server 1048 tests, in 3m20s, against a PostgreSQL container. One annotation warning has not been read. Browser tests (`e2e/`) are not in CI.
2. Deployment checklist: execution stays **off in production** until `docs/threat-model-execution.md` section 7 passes; document key management and rotation.
3. Features not built: visual endpoint editor (FR-08); password reset and email verification (need an email service); account deletion (open decision on the data). A second workspace needs a server endpoint and approval.
4. Owner decisions on `design.md` sections 25 and 26 were made on 2026-11-30 (`tasks.md` section 29): atomic reorder and account settings built; the rest decided against for now.

**Working rules that still apply:** no Claude co-author line on commits; keep the git identity; hosted PostgreSQL for dev and tests only with unique per-run ids, never wipe data; do not run the full server suite often (about 14 minutes); ask before commit or push; browser tests tag their accounts with a run id and remove them (`e2e/README.md`).

# 11. Memory maintenance rules

Update this file when a durable project fact changes:

- A stack or architecture decision is accepted/rejected.
- A milestone is completed and verified.
- A significant bug and its root cause/fix are established.
- A new project constraint or product requirement is agreed.
- The next step or project status changes.

Do not copy every chat message here. Keep detailed requirements in PRD, implementation design in architecture, coding conventions in rules, UI direction in design and task status in tasks. This file is the compact handoff summary.

## Current state — 2026-11-27 (supersedes sections 3 and 10 where they differ)

- **UI alignment plan (`tasks.md` section 23) implemented and tested, UNCOMMITTED, no real-browser check.** Approved design = `docs/design.md` sections 19–27 (`UIdesign.md` has a superseded banner). Built: server-side redaction of sensitive response headers inside `execute()` (`execution/response-headers.ts`; Set-Cookie keeps name and attributes; header assertions can no longer compare credential values), Move and Move up/down (existing PATCH endpoints, one PATCH per changed sibling), Auth tab as a helper over header and parameter rows (no `auth` field), request tabs (`client/src/features/requests/tabs/`: max 8, all tabs stay mounted, per-tab ids via `IdScope`, browser storage holds ONLY open request ids and the active id, `serializeTabs` is the only writer). Rules: Cookies tab approved 2026-11-28 (names and attributes only); no drag and drop; no folder moves across collections; never persist unsaved credentials or responses. Lessons: closing or saving the tab that is showing changes the tab list and the address in two renders, so `settling`/`closingDraft` guards stop a duplicate tab from opening; schema validation errors return 400 (business rules 422); the test helper `renderApp` clears `devapi.openTabs.*` per render. Open: browser check, owner decisions in `design.md` section 25/26, Documentation screens, assertion editor UI. Another session's server work (documentation, assertions) shares the working tree: do not commit it with the UI files.
- **UI restyle (2026-11-27):** the client uses the `docs/UIdesign.md` section 19 indigo palette. Tokens are in `client/src/styles/index.css` (`@theme`: `brand-*`, `neutral-*`, `fg*`, `line*`, `surface*`, semantic status colors). Shared classes there: `btn btn-primary|secondary|danger|danger-outline|ghost`, `btn-sm`, `input`, `input-sm`, `input-mono`, `field-label`, `field-hint`, `card`, `notice notice-danger|warning|info`, `link`, `method-badge`. Use these, not raw colors. Inter / JetBrains Mono are named with system fallbacks only (no font package installed). Not yet done: real-browser visual check, dark theme. The response viewer and History page exist (Phase 5).
- **Reference viewer (own React, ADR-007 accepted 2026-11-28) built and tested, UNCOMMITTED** (`tasks.md` section 27, `architecture.md` 11.5): `client/src/features/documentation/viewer/`. Text only, no Try It, no fetch from the viewer (a source-guard test enforces it), reads the revision via the export endpoint. The user said: do not commit or push without approval. Another session is adding `e2e/` (Playwright) and touched `package.json`, `client/vite.config.ts`, `.gitignore`: not mine, do not stage with the viewer.
- **Front end for the finished backend** (`tasks.md` section 26): Documentation screens routed and linked; Tests tab (assertion editor + run + results) on saved requests in `client/src/features/assertions`. The structured Auth field and Scalar need the user's decision. Client suite: 313 tests.
- **FR-07 backend built and tested, UNCOMMITTED** (`tasks.md` section 25, `docs/secrets-management.md` section 10, `docs/threat-model-execution.md` section 11). Structured encrypted `auth` setting (Bearer, Basic, API key in header or query), applied in `prepareRequest`, https-only rule, `credentialHeaders` dropped on cross-origin redirects. Ask before committing; `execution.service.ts` has one line of this work next to the other session's uncommitted lines (stage mine only). Pushed so far: `30644ce`.
- **Phase 8 backend (assertions: `server/src/modules/assertions`, `TestAssertion` table) built and verified, UNCOMMITTED** (`tasks.md` section 22). Assertions are data only; the CHECK constraint is the allow-list; the path language is a tiny own-properties-only subset; `POST /requests/:id/test` runs the saved request through the execution service. No UI yet.
- **Phase 7 (OpenAPI 3.1 import/revisions/export) built and verified, UNCOMMITTED** (`tasks.md` section 21). New: `DocumentationProject`/`SpecRevision` tables, `server/src/modules/documentation` (engine in `openapi/`), `client/src/features/documentation`. Dependencies added with approval: `yaml`, `ajv@8`, `@apidevtools/openapi-schemas`. **The UI is not linked into App.tsx/AppShell.tsx because the user is editing those files**: ask before touching them; the route list is `documentationRoutes`. Stage only my files when committing: the user has many uncommitted client edits and `docs/UIdesign.md`.
- **Phase 6 (environments, variables, encrypted secret variables) built and verified, UNCOMMITTED** (`tasks.md` section 20). New: `Environment`/`EnvironmentVariable` tables, `server/src/modules/environments`, `shared/variables.ts`, `shared/secret-mask.ts`, `client/src/features/environments`. Secret variables are decrypted only in `resolveEnvironmentVariables`, after an execution slot is held; history keeps secret variables as `{{name}}` (`PreparedRequest.historyUrl`); never log `prepared.url`. Do not commit or push without the user's approval.
- **Phase 5 (Send button, response viewer, sanitized history) built, verified and committed (8b5d029, CI green)** (`tasks.md` section 19). New: `RequestRun` table, `server/src/modules/history`, `client/src/features/execution` and `client/src/features/history`. History rows hold no headers, bodies or query strings by design (no such columns). Full server run: 712 passed, 4 failed on a database transaction timeout (P2028) in test setup, files passed when rerun; CI (local Postgres) passed the full suite, so the timeouts are a hosted-database issue.
- **Hardening round done and committed** (`tasks.md` section 18): credential encryption (`docs/secrets-management.md`), configurable execution limits, port allow list, second security review. `ENCRYPTION_KEY` is now REQUIRED in `server/.env` (a key was generated there; never print or commit it; tests use their own key). The user approved Phase 5 on 2026-11-27.
- **Phase 4 (secure execution engine) is built and verified on the server** (`tasks.md` sections 16 and 17, `docs/threat-model-execution.md`). No Send button yet. Execution is off by default in production. The user is restyling the client UI in parallel (uncommitted changes to many client files, `docs/UIdesign.md`): do not touch or commit those files unless asked.
- **Phase 3 (request builder UI) is built and verified** (`tasks.md` section 15). The user accepted the 12 pending decisions on 2026-11-27 (`tasks.md` section 14): read that section before Phase 4. Do not add a Claude co-author line to commits; keep the existing git identity.
- **Phase 2 (collections, folders, saved requests) is built and verified** (`tasks.md` sections 12 and 13; decisions there are PROPOSED). The Phase 1 front end (login, register, sign out) is done too.
- **Phase 0 and Phase 1 are built and verified** (`tasks.md` sections 8 and 10). `npm run check` and `npm run build` pass. Pushed to https://github.com/usmanm2737/devapi (branch `main`) on 2026-11-27. The remote had only GitHub's auto-created README commit, which was kept underneath ours (rebase, no force-push). The first CI run passed all steps (user-confirmed via screenshot). CI is much faster than local tests because it uses a local Postgres container.
- **Phase 1 delivered:** Prisma 7 + hosted Supabase Postgres (session pooler); User/Session/Workspace/WorkspaceMember; register, login, logout, `/auth/me`; personal workspace on signup; hashed sessions in an HttpOnly cookie; Origin-based CSRF check; login rate limit; `/health/ready`; two-user authorization tests. `requireWorkspaceMember(userId, workspaceId)` in `modules/workspaces` is the one authorization check every future workspace feature must call.
- **Stack versions in use:** Node 26 (LTS), npm workspaces, Express 5, Zod 4, pino 10, Vite 8, React 19, Tailwind 4, TanStack Query 5, Vitest 5, TypeScript 6.
- **Approved decisions:** npm workspaces; pino logger; `*.handler.ts` naming; health at `/api/v1/health/live`; hosted dev database; auth/sessions/workspace are Phase 1 prerequisites (review decision 1).
- **Prettier ignores `docs/` and `AGENTS.md`** so formatting never rewrites the user's documents. Never run `npm run format` on the whole repo without asking.
- **Next action:** the user asked for backend work to be pushed first and for the backend plan to continue; the backend of Phases 5 to 7 is pushed (last pushed commit `4b6f59b`). Phase 8 backend is built but not committed: ask before committing. Remaining backend plan items: none besides hardening; remaining front-end work (documentation UI linking, Scalar rendering, assertion editor) waits for the user's client work. Stage only my files when committing (never the user's client edits or `docs/UIdesign.md`). The user asked that the full server test suite (about 14 minutes) not be run often: run targeted tests; CI runs the full suite on push.

### Lessons (do not repeat)

- Windows shell: `pkill` and Python do not exist. Stop dev servers with PowerShell `taskkill /PID <id> /T /F` after finding PIDs via `Get-NetTCPConnection`. Verify ports are free afterwards.
- After hand-editing a workspace `package.json`, run a plain `npm install` at the repo root before `npm install -w ...`, otherwise npm crashes with "Cannot read properties of null".
- pino-http already types `req.id` as `string | number | object`; do not redeclare it. Use `String(req.id)`.
- Large multi-file bash heredocs can fail to parse; use the Write tool for source files.
- Integration tests run against the real hosted dev database and delete their own users (`@example.test` emails). The session pooler caps total connections, so `server/src/tests/setup.ts` disconnects after every file and the pool is capped by `DATABASE_POOL_MAX`. Without that, later test files fail with opaque Prisma errors.
- npm `latest` for `prisma` is a release candidate; keep `prisma` and `@prisma/client` pinned to the same stable version (7.10.1).
- `@node-rs/argon2` fails to load on this Windows machine; password hashing uses Node built-in `crypto.argon2` instead.
- Never run `psql`-style checks that print `DATABASE_URL`. Validate its shape with `new URL()` and print only non-secret parts.
- Workspace-scoped routes live under `/api/v1/workspaces/:workspaceId/...`. `requireAuth` then `requireWorkspace` run first; handlers read `currentWorkspaceId(req)`. Every repository query must filter by workspace (directly or through `collection: { workspaceId }`).
- Folder-structure changes run in a transaction that locks the collection row (`lockCollectionRow`) so races cannot create loops or exceed limits.
- Client tests: closed `<details>` menus are still in the DOM, so scope queries to the right row. Wait for navigation (e.g. a new heading) rather than for values the user just typed.
- Server tests are slow (remote database latency) and one run stalled for 5 minutes. Run single files while iterating; run the full suite in the background.
- Test data: each vitest run has a run ID (`TEST_RUN_ID`, set in `server/vitest.config.ts`); test users use `@run-<id>.example.test`; cleanup deletes only that domain. Never reintroduce a global wipe, truncate, or reset. Use the hosted database only.
- Sessions: `authenticateSessionToken` enforces idle (30 min) and absolute (7 day) expiry and refreshes `lastSeenAt` at most once a minute. Sign-in and register end the session cookie the browser presented (rotation).
- JSON bodies are parsed per route area (10 KB auth, 100 KB default, 6 MB requests), after authentication, so anonymous callers cannot make the server read large bodies.
- Execution tests: the app has two builds in tests, the shipped strict one and one with a client that also allows 127.0.0.1 (a constructor argument, never configuration). Use `startServer` from `server/src/infrastructure/http/test-support.ts` for target servers; never contact real hosts. TLS tests generate certificates with the `selfsigned` dev dependency, so no key is committed.
- The IP policy (`ip-policy.ts`) is the single authoritative rule. Do not add a second implementation anywhere.
- `git add -A` would commit the user's in-progress UI work. Stage specific paths instead.
- Secrets: credentials in Cookie/Authorization/API-key headers are encrypted (`request-secrets.ts`); API rows carry mask + `secretId`; matching is by id inside the request's own stored headers. `resolveExecutionSource` is the only place stored secrets are decrypted, after a concurrency slot is taken. The one definition of a credential header is `shared/sensitive-names.ts`.
- Never run untrusted-document parsing or validation on the main thread (a hostile 2 MB OpenAPI document took 6 s): use `analyzeOpenApiIsolated`. Never log a raw error object: the logger's `err` serializer is an allow-list because Postgres/Prisma errors carry the failing row's values (`tasks.md` section 23).
- OpenAPI: the official 3.1 schema reaches Schema Objects via `$dynamicRef: "#meta"`, which Ajv resolves wrongly (every `$ref` in a schema fails). `openapi/validate.ts` rewrites those references. The `schema-base.json` in the package has a typo (`"$ref\""`): do not use it. Never fetch or resolve an external `$ref`.
- Variables: one definition of `{{name}}` and of a valid name lives in `shared/variables.ts` (server) and is mirrored in `client/src/features/environments/placeholders.ts` and `validation.ts`; keep them in step. Substitution is one pass and its output is validated like typed text.
- Never filter or copy a full request into history: history has its own narrow input type (`RecordRunInput`) with no header/body/query fields, and stores `urlForHistory(url)` only.
- When a shell script has template literals or backticks, write it to a file with the Write tool and run it; inline `node -e` and heredocs have failed repeatedly.
- Tests that need a target on a random port must allow that port in the policy (`createStrictPolicy({ allowedPorts })`), or the port rule hides what the test is meant to prove.
- Large code edits through the shell lose backticks and template literals. Use the Write and Edit tools for source files, never `node -e` with embedded template strings.
- Access logs must never include headers or query strings (they can carry secrets). The serializers in `server/src/app.ts` enforce this.

## Confirmed backend module convention

Backend features are organized as separate modules. Each module owns its routes, handlers/controllers, services, validation schemas, feature-specific types/DTOs, tests and repository/data-access files where needed. The expected flow is `route → middleware → handler → service → repository → database`. Keep routes and handlers thin, business rules in services, and database access in repositories/data-access code. Shared utilities must be genuinely reusable; centralized config, logger, database client and error middleware remain cross-cutting application infrastructure. See `architecture.md` and `rules.md` for the detailed conventions.

## AI agent instructions — 2026-11-26

- [x]  Drafted a repository-level `AGENTS.md` for Claude Code and other AI coding agents.
- Covers project source of truth, efficient task workflow, token discipline, modular architecture, security, database rules, testing, official documentation, session memory, Git safety, and Definition of Done.
- The file is generated as a downloadable artifact in the ChatGPT conversation. It has not yet been placed or committed in the local project repository.
- Next step: place `AGENTS.md` in the repository root so coding agents can discover it before working.
## Handover — 2026-12-02

- Built and pushed to the `editscript` remote: saving response values into variables, import from cURL, import from Postman (`tasks.md` section 31). Next: phase 3, the collection runner (must respect the execution rate limits).
- `origin`, the `client`/`server` branches and the separate `devapi-client`/`devapi-server` repositories do not have this work.
- Never commit `image.png` or `script.js` (unrelated files in the repo root); run ESLint with `--ignore-pattern script.js`.
- Open: no `trust proxy` setting, so behind a host all users share the sign-in rate limit; no real Postman export has been tried.
- Python is not installed. For multi-file edits, write a Node script with the Write tool; shell heredocs lose backslashes.
- Decided 2026-12-02 (owner): no support for `localhost` or private-network APIs. The destination rules stay as they are; do not propose local mode, browser sending or a helper program again unless asked.
- Account features (password reset, email confirmation, deletion) were built on 2026-12-02: `tasks.md` section 32. In development, mail lands in `server/.outbox/`. The `live` branch must get them by merging `main` (keep documentation removed there; its delete-account text mentions documents).

## The `live` branch (this branch)

- The owner deploys from `live`. It is `main` without the Documentation feature, which will be published later: the client pages and viewer, the server module and its three dependencies are removed.
- The database schema and migrations are unchanged (the documentation tables stay, unused), so publishing later needs no data change.
- To update `live`: merge `main` into it and keep the documentation files deleted. To publish documentation: revert the commit that removed it.

## Handover — 2026-12-09 (free trial of sending)

- Live on Render (owner's account): server `https://devapi-server.onrender.com` (Web Service, free plan, `EMAIL_PROVIDER=none`, no `REQUIRE_VERIFIED_EMAIL`) and web app `https://devapi-client.onrender.com` (Static Site; rewrite `/api/*` to the server, then `/*` to `/index.html`). Both come from the `devosmanm/devapi-server` and `devapi-client` repositories, not `editscript`. Sign-in works through the rewrite. A cron service pings `/api/v1/health/ready` to keep the free server awake. Render's free plan blocks outbound mail ports; Brevo over HTTPS was proposed, not built.
- Built and pushed (not yet deployed when this was written): the free trial (`tasks.md`, section "Free trial of sending", and `threat-model-execution.md` threats 25 and 26). To use it on Render: set `EXECUTION_ENABLED=true`, `EXECUTION_TRIAL_ENABLED=true` and `EXECUTION_FULL_ACCESS_EMAILS=<the owner's registered address>`. The server refuses to start in production with sending on and no trial.
- Open: check from two networks that sign-in limits count each visitor separately (`TRUST_PROXY_HOPS` may need 2 behind the static-site rewrite); the user-side security items; `npm audit` shows 3 high findings on the server (not looked at); the Prisma 8 release candidate is not an upgrade target.
- 2026-12-09: `EMAIL_PROVIDER=brevo` added (`tasks.md`). Render settings to use it: `EMAIL_PROVIDER=brevo`, `BREVO_API_KEY`, `EMAIL_FROM="DevAPI Studio <sender set up in Brevo>"`; leave `REQUIRE_VERIFIED_EMAIL` unset (it defaults to true) and run `npm run email:test -w server -- <address>` locally first. Unproven: real delivery, and delivery from a gmail.com sender.
