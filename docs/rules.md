**File:** `rules.md`
**Document type:** Engineering standards and coding conventions
**Version:** 1.0
**Status:** Project baseline — apply from the first implementation commit
**Applies to:** `client/`, `server/` and project-level configuration

# 1. Purpose

These rules keep DevAPI Studio consistent, maintainable, secure and easy to extend. The project uses a modular structure: each feature owns its implementation, shared utilities contain genuinely reusable functions, and code is not duplicated across features.

When a rule conflicts with security or correctness, security and correctness take priority. If a rule needs an exception, document the reason rather than silently creating a different pattern.

# 2. Core engineering principles

1. **Modular by feature:** each business feature has its own module.
2. **Single responsibility:** a file, function or module should have one clear reason to change.
3. **DRY without over-abstraction:** reuse stable behavior, but do not create generic frameworks for one-off code.
4. **Explicit dependencies:** use imports and exports; avoid hidden global state.
5. **Validate at boundaries:** validate HTTP input, environment configuration, imported files and external responses.
6. **Type safety:** prefer explicit TypeScript types and narrow types over `any`.
7. **Secure by default:** authorization, secret redaction and outbound request safety are backend responsibilities.
8. **Readable over clever:** straightforward code is preferred to compressed or surprising implementations.
9. **Test behavior:** important business and security rules must have automated tests.
10. **No invented progress:** document only work that has actually been implemented and verified.

# 3. Project structure conventions

Use the repository layout in `architecture.md`. Keep frontend and backend separate. Within each application, organize by feature/domain.

Example backend feature:

```
server/src/modules/collections/
├── collections.routes.ts
├── collections.handler.ts
├── collections.service.ts
├── collections.repository.ts
├── collections.schema.ts
├── collections.dto.ts
├── collections.types.ts
└── collections.test.ts
```

Do not create every file automatically if a module is still small. Add a file when its responsibility exists. A simple feature may initially have a route, schema and service; split repository/DTO/test files when useful.

Example frontend feature:

```
client/src/features/collections/
├── api/
│   └── collections.api.ts
├── components/
├── hooks/
├── pages/
├── schemas/
├── types/
└── index.ts
```

Keep feature-specific components and helpers inside their feature. Put a component or helper in a shared directory only when more than one feature genuinely uses it and the behavior is stable.

# 4. File and naming conventions

| Item | Convention | Example |
| --- | --- | --- |
| Folders | kebab-case or lowercase | `request-builder/` |
| TypeScript files | descriptive kebab-case | `request-execution.service.ts` |
| React components | PascalCase | `ResponseViewer.tsx` |
| Variables/functions | camelCase | `resolveEnvironmentVariables` |
| Types/interfaces | PascalCase | `ExecutionResult` |
| Constants | UPPER_SNAKE_CASE for true constants | `MAX_RESPONSE_BYTES` |
| Zod schemas | camelCase + Schema | `createRequestSchema` |
| Test files | source name + test/spec | `collections.service.test.ts` |
| Environment keys | UPPER_SNAKE_CASE | `DATABASE_URL` |

Use names that describe intent. Avoid vague names such as `data`, `item`, `helper`, `common` or `utils` when a more precise name is possible.

# 5. Imports and exports

- Use ES module `import` and `export` syntax consistently.
- Prefer named exports for services, utilities, schemas and types.
- Use default exports only where the framework or component convention benefits from them (for example, a React page/component if the project standard chooses that style).
- Avoid wildcard/barrel exports that create circular dependencies or hide where code comes from.
- A feature may expose a deliberate public API through its `index.ts`; do not export every internal file automatically.
- Keep imports grouped: external packages, internal aliases, relative imports, then type-only imports where appropriate.
- Use `import type` for types when it improves clarity and avoids runtime imports.
- Configure TypeScript path aliases only when they improve readability; do not use aliases to bypass module boundaries.
- Do not import another feature's private implementation file. Import its public service/API or shared contract.
- Remove unused imports and dead exports.

# 6. Utility functions and avoiding repetition

A utility function should be:

- Reusable across multiple features or clearly reusable within a shared technical layer.
- Focused on one operation.
- Predictable and preferably pure.
- Independently testable.
- Named after the result or operation it performs.

Good shared utility examples:

- Safe URL parsing helpers.
- Date and duration formatting.
- JSON formatting/validation helpers.
- Redaction helpers.
- Cryptographic helper wrappers.
- Common response/error formatting.

Keep business rules in the owning feature's service/domain layer. Do not put collection-specific rules in a global `utils.ts`.

Avoid:

- One giant `utils.ts` containing unrelated functions.
- Copy-pasting the same validation or transformation into several modules.
- Abstracting two similar lines into a complex generic helper before the shared behavior is understood.
- Duplicating security logic. Security-critical URL/IP validation must have one authoritative implementation and tests.

# 7. Configuration and environment variables

- Keep application configuration centralized in `server/src/config/`.
- Parse and validate environment variables once at startup with Zod.
- Export a typed immutable configuration object; application modules should import it instead of reading `process.env` throughout the codebase.
- Keep local secrets in an untracked `.env` file.
- Commit `.env.example` with variable names and safe placeholders only.
- Never commit API keys, passwords, session secrets, encryption keys or production connection strings.
- Fail fast on missing or malformed required configuration.
- Do not silently substitute insecure production defaults.
- Keep client-exposed variables separate and never expose server secrets through Vite's public environment prefix.

Suggested configuration files:

```
server/src/config/
├── env.schema.ts
├── env.ts
└── constants.ts
```

# 8. Logging and console output

Use **one centralized logging entry point** for the backend (for example, `server/src/infrastructure/logging/logger.ts`). Application code must not scatter direct `console.log`, `console.error` or `console.warn` calls.

- Use structured log levels: debug, info, warn and error.
- Include a request/correlation ID where applicable.
- Use readable output locally and structured JSON in production.
- Redact credentials, cookies, authorization headers, API keys, secret variables and sensitive payloads.
- Never log full request/response bodies by default.
- Do not log raw upstream URLs if they may contain credentials or sensitive query parameters.
- Keep one logger configuration; do not create separate ad-hoc log files per feature.
- Direct console output is acceptable only in the process bootstrap before the logger is initialized, or in a temporary local debugging change that is removed before commit.

Frontend code should use a consistent development-only diagnostic approach and must not print secrets or response payloads to the browser console.

# 9. Backend module responsibilities

Use the layered pattern described in `architecture.md`:

- **Routes:** declare HTTP methods/paths and middleware; no business logic.
- **Handlers:** translate HTTP input to service calls and service results to HTTP responses.
- **Schemas:** validate params, query strings and request bodies.
- **Services:** own use cases, business rules and orchestration.
- **Repositories:** own database queries through Prisma.
- **DTOs:** define safe response shapes; never return raw Prisma records by default.
- **Infrastructure:** database, logger, crypto and HTTP transport adapters.

Keep Express request/response types at the HTTP boundary. Domain services should be testable without starting an Express server.

# 10. Frontend conventions

- Keep components focused and composable.
- Keep API calls in feature API modules, not scattered inside JSX.
- Use TanStack Query for backend/server state.
- Use React state for local UI state such as tabs, dialogs and editor panels.
- Keep unsaved editor state distinct from persisted server data.
- Handle loading, empty, success and error states explicitly.
- Avoid prop drilling across many layers; introduce context only for genuinely shared UI state.
- Do not put secrets in localStorage, sessionStorage, URLs or analytics.
- Use accessible labels, keyboard interactions and semantic HTML.

# 11. API and validation standards

- Version backend routes under `/api/v1`.
- Validate every external input with Zod before business logic.
- Validate environment configuration at process startup.
- Use request/response DTOs and a consistent error response format.
- Use correct HTTP methods and status codes.
- Do not trust IDs or workspace identifiers supplied by the client; verify ownership/membership on the server.
- Distinguish an upstream HTTP error response from a transport failure.
- Keep API error messages actionable but do not expose stack traces, SQL details or internal network information.

# 12. Database and Prisma standards

- Model relationships and constraints explicitly in Prisma.
- Use migrations for every schema change; do not rely on ad-hoc production schema edits.
- Scope user-owned queries by the authorized workspace.
- Select only required columns and avoid returning sensitive fields.
- Use transactions for multi-record operations that must succeed or fail together.
- Add indexes for actual lookup and relationship patterns.
- Use raw SQL only when justified; parameterize it and document why Prisma's normal API is insufficient.
- Never concatenate untrusted values into SQL.
- Treat migrations as reviewed, version-controlled source code.

# 13. Security rules

- Enforce authentication and authorization on the backend.
- Apply workspace ownership checks to every protected read, update and delete.
- Hash passwords using a modern password-hashing algorithm.
- Store only hashed opaque session tokens.
- Encrypt environment secrets at rest and keep encryption keys outside the database.
- Redact secrets from logs, history, errors, exports and client responses.
- Validate HTTP destinations and resolved IPs before outbound execution; revalidate redirects and pin approved destinations.
- Enforce request/response size limits, timeouts, concurrency and rate limits.
- Never execute user-provided JavaScript, shell commands or arbitrary uploaded code on the server.
- Render upstream response content as untrusted data; never inject raw HTML.
- Do not disable TLS certificate validation.
- Do not weaken security controls to make a demo work; use controlled local test fixtures.

# 14. Error handling

- Use typed application errors with stable error codes.
- Handle expected validation, authorization, not-found, conflict, rate-limit and upstream errors explicitly.
- Use one centralized Express error middleware.
- Do not swallow errors silently.
- Do not expose internal exception messages to users.
- Preserve the original error as a cause where useful for safe internal logging.
- Ensure failed upstream requests do not leave misleading success history records.

# 15. Testing standards

- Unit-test pure utilities and business rules.
- Integration-test routes, database behavior and authorization.
- Test frontend loading, empty, success and failure states.
- Add security regression tests for SSRF, redirect validation, IDOR, secret redaction and resource limits.
- Use deterministic test data and controlled mock/test servers.
- Tests must not depend on real third-party APIs unless explicitly designed as opt-in integration tests.
- Fix the underlying issue when a test fails; do not delete or weaken a test just to get a green build.

# 16. Code quality and commits

Before a change is considered complete:

- TypeScript type-check passes.
- Linting passes.
- Relevant tests pass.
- No secrets or temporary debugging code remain.
- Error and loading states are handled.
- Authorization and validation are reviewed.
- README or technical docs are updated if behavior or setup changes.

Use small, descriptive commits, for example:

- `feat(collections): add collection creation`
- `fix(execution): reject private IPv6 destinations`
- `test(auth): cover expired sessions`
- `docs(architecture): clarify module boundaries`

# 17. Definition of Done

A feature is done only when:

- Its behavior meets the relevant PRD acceptance criteria.
- Code is placed in the correct feature module.
- Reusable behavior is shared without over-abstraction.
- Inputs are validated and permissions enforced.
- Errors and edge cases are handled.
- Tests cover the main behavior and important failure paths.
- Logging is safe and useful.
- Documentation and project task status are updated.
- The change has been run and verified locally.

# 18. Rule maintenance

If a convention changes, update this file and the relevant architecture document in the same change. Do not leave conflicting instructions in multiple places. Record meaningful architectural changes in the ADR section of `architecture.md`.

## Backend feature-module file conventions

Every backend feature should own its routes, handler/controller, service, validation schema and any feature-specific types, DTOs, repository and tests it needs. Keep these files together under `server/src/modules/<feature-name>/`.

Example:

```
modules/collections/
  collections.routes.ts
  collections.handler.ts
  collections.service.ts
  collections.repository.ts
  collections.schema.ts
  collections.types.ts
  collections.test.ts
```

Use the following responsibilities consistently:

- **Routes:** map HTTP endpoints to middleware and handlers; no business logic.
- **Handlers/controllers:** translate Express input into service calls and translate results/errors into HTTP responses; no direct database queries.
- **Schemas:** validate params, query and body at the API boundary with Zod.
- **Services:** contain business rules and orchestration; remain independent of Express objects.
- **Repositories:** contain Prisma/database access when separating persistence improves clarity; no business rules.
- **Types/DTOs:** keep feature-specific contracts close to the feature and avoid returning raw database models by default.
- **Tests:** cover module behavior, validation and persistence/integration paths as appropriate.

The normal flow is `route → middleware → handler → service → repository → database`. Keep the response mapping in the handler. A service may use another feature only through its documented/public interface.

Not every module needs every file immediately. Do not create empty files or unnecessary layers for trivial functionality. Keep shared utilities for cohesive, genuinely reusable functions; never use a global `utils.ts` as a dumping ground. Use explicit imports/exports, avoid circular dependencies and expose a module `index.ts` only when another module needs a stable public interface.

Cross-cutting infrastructure (centralized config, logger, error middleware, database client and common middleware) belongs outside individual feature modules in dedicated application-level locations.