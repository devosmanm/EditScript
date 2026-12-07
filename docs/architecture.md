**Document type:** System architecture and technical design
**Version:** 1.0
**Status:** Proposed implementation baseline — decisions can be revised through Architecture Decision Records (ADRs)
**Parent specification:** DevAPI Studio — Software Requirements Specification (SRS)
**Scope:** MVP architecture; future collaboration and advanced features are deliberately excluded.

> **Architecture goal:** Build a secure, understandable, maintainable modular monolith that lets a developer compose, execute, organize, document and test HTTP APIs. The system must be safe by design because it sends outbound requests and stores credentials.
> 

## 1. Executive architecture summary

DevAPI Studio will start as a **modular monolith** in a single Git repository:

- **Web client:** React + TypeScript + Vite, Tailwind CSS, React Router and TanStack Query.
- **Application API:** Node.js + Express + TypeScript, organized by business domain.
- **Database:** PostgreSQL accessed through Prisma.
- **Validation:** Zod at application boundaries.
- **HTTP execution:** a dedicated server-side execution module using a controlled HTTP transport, strict destination validation, timeouts, response limits and manual redirect handling.
- **API contract and documentation:** OpenAPI 3.1 is the portable contract format; an own React reference viewer renders stored documents (ADR-007).
- **Automated assertions:** a restricted, declarative assertion engine; no arbitrary user JavaScript execution on the server.
- **Testing:** Vitest, Supertest and browser end-to-end tests in a later milestone.

A modular monolith is intentionally chosen over microservices. It keeps local development, debugging, deployment and transactions straightforward while preserving clear module boundaries. A module can be extracted into a separate service only if a real scaling or isolation requirement appears.

### 1.1 Architecture principles

1. Security boundaries are enforced on the server, never trusted to the browser.
2. Every user-owned record is scoped through a workspace and authorized membership.
3. OpenAPI is the canonical representation of a documentation project; rendered docs are a view of that contract.
4. The request execution engine is isolated from ordinary CRUD routes and treated as a high-risk subsystem.
5. Secrets are stored separately from ordinary request configuration and are redacted from logs, history, exports and errors.
6. External HTTP responses are untrusted input and must be size-limited and rendered safely.
7. Validate at every system boundary; TypeScript types alone do not validate runtime data.
8. Build the smallest useful MVP first. Do not introduce queues, Redis, microservices or a complex plugin system without a demonstrated need.

## 2. System context and actors

### 2.1 Actors

| Actor | Responsibilities |
| --- | --- |
| Registered user | Creates workspaces, collections, requests, environments, documentation and tests; executes API requests. |
| Platform administrator | Performs limited platform-level account and operational administration. Admin UI is not an MVP priority. |
| External API | The destination server called by a user's configured request. It is untrusted and may be unavailable or malicious. |
| Browser | Hosts the React application; stores only short-lived UI state and receives sanitized API responses. |

### 2.2 System context diagram

```mermaid
flowchart LR
  U[Developer / QA user] --> B[Browser]
  B --> W[DevAPI Studio Web Client]
  W --> A[DevAPI Studio Application API]
  A --> DB[(PostgreSQL)]
  A --> X[Outbound Request Execution]
  X --> E[External API]
  A --> O[OpenAPI Import / Export]
  O --> S[OpenAPI 3.1 Document]
  S --> R["Reference viewer (React)"]
```

The browser never connects directly to PostgreSQL and never receives database credentials. The browser sends application requests to the Express API. The server performs authorization, validation, persistence and controlled outbound HTTP execution.

## 3. Container and runtime architecture

### 3.1 Logical containers

| Container | Responsibility | Technology |
| --- | --- | --- |
| Web client | Request builder, collections, environments, response viewer, docs editor and history UI | React, TypeScript, Vite |
| Application API | Authentication, authorization, CRUD, orchestration and response shaping | Express, TypeScript |
| PostgreSQL | Durable application data | PostgreSQL |
| Request execution module | Safely sends configured requests to external APIs | Node.js + controlled Undici transport |
| OpenAPI module | Parses, validates, imports and exports OpenAPI documents | OpenAPI 3.1-compatible parser/validator |
| Assertion engine | Evaluates allow-listed assertions against responses | TypeScript, deterministic evaluator |
| Documentation renderer | Renders OpenAPI reference pages | Own React viewer, no extra dependency (ADR-007) |

These are logical modules, not separate deployable services in the MVP. The web client and API may be deployed as separate build artifacts, but the backend modules run in one Node.js process initially.

### 3.2 Container diagram

```mermaid
flowchart TB
  subgraph Browser
    UI[React UI]
    Q[TanStack Query cache]
    UI <--> Q
  end

  subgraph Node API process
    ROUTER[Express routes]
    AUTH[Authentication and authorization]
    DOMAIN[Domain services]
    EXEC[Request execution service]
    SAFE[Destination and redirect safety]
    OPENAPI[OpenAPI service]
    TESTS[Assertion engine]
    REPO[Prisma repositories]
    ROUTER --> AUTH
    AUTH --> DOMAIN
    DOMAIN --> EXEC
    EXEC --> SAFE
    DOMAIN --> OPENAPI
    DOMAIN --> TESTS
    DOMAIN --> REPO
  end

  Q <--> ROUTER
  REPO <--> DB[(PostgreSQL)]
  SAFE --> EXT[External HTTP APIs]
  OPENAPI --> SPEC[OpenAPI JSON / YAML]
  SPEC --> VIEWER["Reference viewer"]
```

### 3.3 Request/response boundary

- Frontend-to-backend communication uses JSON over HTTPS in production.
- Use a same-origin deployment where practical (for example, `/api/*` routed to Express). This reduces CORS complexity.
- In local development, Vite may proxy `/api` to the Express development server.
- The backend returns application DTOs, not raw Prisma model objects.
- Responses must not include password hashes, encrypted secret values, internal stack traces or private infrastructure details.

## 4. Recommended repository and folder structure

Use one repository with separate `client`, `server` and `docs` directories. This is easier to understand than a large workspace/monorepo setup and still keeps frontend and backend code independent.

```
devapi-studio/
├── client/
│   ├── public/
│   └── src/
│       ├── app/                 # App bootstrap, providers, router
│       ├── components/          # Shared UI components
│       ├── features/
│       │   ├── auth/
│       │   ├── dashboard/
│       │   ├── request-builder/
│       │   ├── response-viewer/
│       │   ├── collections/
│       │   ├── environments/
│       │   ├── documentation/
│       │   ├── tests/
│       │   └── history/
│       ├── hooks/
│       ├── lib/                 # API client, formatting helpers
│       ├── routes/
│       ├── styles/
│       └── types/
├── server/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── migrations/
│   └── src/
│       ├── app.ts               # Express app composition
│       ├── server.ts            # Process startup and shutdown
│       ├── config/              # Validated environment configuration
│       ├── middleware/          # Auth, validation, errors, rate limits
│       ├── modules/
│       │   ├── auth/
│       │   ├── workspaces/
│       │   ├── collections/
│       │   ├── requests/
│       │   ├── environments/
│       │   ├── execution/
│       │   ├── documentation/
│       │   ├── tests/
│       │   └── history/
│       ├── infrastructure/
│       │   ├── database/
│       │   ├── http/
│       │   ├── crypto/
│       │   └── logging/
│       ├── shared/
│       │   ├── errors/
│       │   ├── validation/
│       │   └── types/
│       └── tests/
├── docs/
│   ├── architecture/
│   ├── decisions/
│   └── openapi/
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

**Module rule:** a feature module owns its routes, schemas, service logic and repository access. Other modules should call its exported service interface rather than reaching into its private files. Shared folders are for genuinely reusable infrastructure, not a place to put all business logic.

Do not create a shared TypeScript package at the start. If duplicated API contracts become a real problem, introduce a small shared package later.

## 5. Backend internal architecture

Use a layered structure within each domain module:

1. **Route/controller:** receives HTTP input, calls validation and invokes a service; does not contain business rules.
2. **Schema/DTO:** validates request parameters, body and query values with Zod; defines safe response shapes.
3. **Service:** implements use cases and business rules; coordinates repositories and other modules.
4. **Repository/data access:** uses Prisma to query and persist data; always applies workspace/ownership scope.
5. **Infrastructure adapter:** integrates with PostgreSQL, encryption, logging, HTTP transport or other external capabilities.

### 5.1 Example: save a request

```
POST /api/requests
       |
       v
Express route
       |
       v
Authenticate session
       |
       v
Validate body with Zod
       |
       v
Request service
       |
       +--> Verify workspace membership
       |
       +--> Validate referenced collection/folder
       |
       +--> Protect secret references
       |
       v
Prisma repository
       |
       v
PostgreSQL
       |
       v
Return sanitized Request DTO
```

### 5.2 Example module responsibilities

| Module | Owns |
| --- | --- |
| auth | Registration, login, logout, session lifecycle and password handling |
| workspaces | Workspace creation and membership authorization |
| collections | Collections, nested folders and ordering |
| requests | Saved request configuration and request CRUD |
| environments | Environment records, variables and secret resolution |
| execution | Runtime request preparation, outbound call, timeout and response normalization |
| documentation | OpenAPI document lifecycle, validation, import/export and publishing |
| tests | Assertion definitions and assertion evaluation |
| history | Sanitized execution metadata and history queries |
| imports | Reading files from other tools (Postman) and creating collections from them through the collections and requests modules |

### 5.3 Dependency direction

- Routes depend on services and schemas.
- Services depend on repository interfaces and infrastructure interfaces.
- Repositories depend on Prisma.
- Domain modules must not import Express request/response objects into business logic.
- The execution module must not accept arbitrary unvalidated network destinations from unrelated code.
- Avoid circular dependencies. If two modules need each other, extract a small shared domain interface or redesign the use case.

## 6. Frontend architecture

### 6.1 Main application layout

The primary workspace UI should use a familiar three-area layout:

- **Left navigation:** workspace, collections/folders, environments and history.
- **Main work area:** request editor or documentation editor.
- **Right/bottom response area:** response status, duration, headers, body and test results.

The layout can be responsive, but desktop is the primary MVP experience because API request configuration and response inspection need screen space.

### 6.2 Frontend feature organization

Each feature should contain its own components, hooks, API functions, schemas and local types where appropriate. Reusable UI components belong in `components/`.

### 6.3 State ownership

| State type | Examples | Recommended owner |
| --- | --- | --- |
| Server state | Collections, saved requests, environments, history | TanStack Query |
| Local UI state | Active tab, modal open/closed, selected panel | React useState/useReducer |
| Form state | Current unsaved request configuration | Feature form state; introduce a form library only if complexity justifies it |
| URL state | Selected collection/request when deep-linking is useful | React Router route/search params |
| Sensitive values | Unmasked token while editing | Short-lived component memory only; never localStorage |

TanStack Query is for data fetched from our backend. It is not a global replacement for all React state.

### 6.4 Request editor behavior

- Keep unsaved editor state separate from the last saved request.
- Show a clear unsaved-changes indicator.
- Sending a request must use a snapshot of the current editor state.
- Disable or guard duplicate Send actions while the same execution is in progress, while still allowing intentional parallel requests if we later support them.
- Display the selected environment and clearly indicate unresolved variables.
- Never silently substitute a missing secret with an empty string.
- Do not persist request secrets in browser localStorage or sessionStorage.

### 6.5 Code editor decision

For the first MVP, use a normal multiline textarea with JSON formatting/validation. Monaco is deferred because it increases bundle size and integration complexity. Add CodeMirror or Monaco only when editing experience becomes a proven product need.

## 7. Database architecture and data model

### 7.1 Data ownership model

All user data belongs to a workspace. A user accesses a workspace through a membership record. For the MVP, each registered user can receive one personal workspace automatically. This makes the data model ready for future collaboration without implementing team collaboration now.

Every read, update and delete query must include a workspace scope derived from the authenticated session and verified membership. Never trust a client-supplied `userId` or `workspaceId` without checking authorization.

### 7.2 Entity relationship diagram

```mermaid
erDiagram
  USER ||--o{ SESSION : has
  USER ||--o{ WORKSPACE_MEMBER : joins
  WORKSPACE ||--o{ WORKSPACE_MEMBER : contains
  WORKSPACE ||--o{ COLLECTION : owns
  COLLECTION ||--o{ FOLDER : contains
  FOLDER ||--o{ FOLDER : nests
  COLLECTION ||--o{ SAVED_REQUEST : groups
  FOLDER ||--o{ SAVED_REQUEST : contains
  WORKSPACE ||--o{ ENVIRONMENT : owns
  ENVIRONMENT ||--o{ ENVIRONMENT_VARIABLE : defines
  WORKSPACE ||--o{ REQUEST_RUN : records
  SAVED_REQUEST ||--o{ REQUEST_RUN : produces
  WORKSPACE ||--o{ DOCUMENTATION_PROJECT : owns
  DOCUMENTATION_PROJECT ||--o{ SPEC_REVISION : versions
  SAVED_REQUEST ||--o{ TEST_ASSERTION : checks
  USER ||--o{ WORKSPACE : creates
```

### 7.3 Proposed core tables

| Table | Important fields | Notes |
| --- | --- | --- |
| User | id, email, passwordHash, createdAt, updatedAt | Email unique; password hash only |
| Session | id, userId, tokenHash, expiresAt, createdAt | Store a hash of the opaque session token, not the raw token |
| Workspace | id, name, createdById, createdAt | Personal workspace created on signup |
| WorkspaceMember | id, workspaceId, userId, role, createdAt | Unique workspace/user pair; MVP role can be OWNER |
| Collection | id, workspaceId, name, description, sortOrder | Workspace scoped |
| Folder | id, collectionId, parentFolderId, name, sortOrder | Self-relation for nesting; validate parent belongs to same collection |
| SavedRequest | id, workspaceId, collectionId, folderId, name, method, urlTemplate, configJson, createdAt, updatedAt | Store non-secret request config; reference secrets rather than embedding plaintext |
| Environment | id, workspaceId, name, createdAt, updatedAt | Unique name per workspace if desired |
| EnvironmentVariable | id, environmentId, key, valueCiphertext, isSecret, createdAt, updatedAt | Encrypt secret values; ordinary non-secret values may be stored normally |
| RequestRun | id, workspaceId, savedRequestId, method, sanitizedUrl, statusCode, durationMs, responseSize, errorCode, createdAt | Store sanitized metadata; response body retention is optional and off by default |
| DocumentationProject | id, workspaceId, name, description, createdAt, updatedAt | Owns OpenAPI specification revisions |
| SpecRevision | id, documentationProjectId, version, openapiVersion, documentJson, createdAt | JSONB document; immutable revision snapshots are useful for history |
| TestAssertion | id, savedRequestId, type, target, operator, expectedValue, enabled | Declarative allow-listed assertions |

The table list is a logical starting schema. Exact Prisma field types, deletion policies, indexes and constraints will be finalized in the database implementation milestone.

### 7.4 Key constraints and indexes

- Unique index on normalized user email.
- Unique index on `WorkspaceMember(workspaceId, userId)`.
- Index on each workspace foreign key used in list queries.
- Index on `RequestRun(workspaceId, createdAt)` for history.
- Index on `SavedRequest(collectionId, folderId)` for navigation.
- Unique `Environment(workspaceId, name)` if environment names are required to be unique.
- Use database foreign keys and appropriate cascade/restrict behavior.
- Use transactions for multi-record operations such as workspace creation and OpenAPI import.
- Validate folder nesting to prevent cross-collection parents and cycles.

### 7.5 JSONB versus normalized columns

Use normal relational columns for identity, ownership, relationships, timestamps, statuses and frequently filtered fields. Use JSONB for flexible request configuration and OpenAPI documents, because headers, parameters, body examples and OpenAPI schemas are naturally structured and evolve over time.

Do not store the entire application database as one JSON document. JSONB is not a replacement for relational constraints or authorization.

### 7.6 Deletion and retention

- Deleting a workspace should be an explicit, confirmed operation.
- Define cascade behavior for child resources and document it.
- Request history should have a configurable retention policy later; MVP can provide manual clearing and a conservative retention limit.
- Never retain raw Authorization headers, cookies or secret variable values in history.
- Avoid storing full upstream response bodies by default; they can contain personal or confidential data.

## 8. Authentication and authorization

### 8.1 MVP authentication flow

Use email/password authentication with server-managed opaque sessions.

1. User submits registration or login form over HTTPS.
2. Server validates input and verifies password using a modern password hashing algorithm (Argon2id is preferred where practical).
3. Server generates a cryptographically random session token.
4. Store only a hash of the token in the Session table.
5. Set the raw token in an HttpOnly, Secure, SameSite cookie.
6. Browser automatically sends the cookie to the same-origin API.
7. Authentication middleware hashes/looks up the token, checks expiry and loads the user.
8. Logout revokes the session and clears the cookie.

Use CSRF defenses appropriate for cookie authentication: SameSite cookies, Origin/Referer validation on state-changing requests and a CSRF token strategy where required by the deployment model.

### 8.2 Authorization rules

- Every protected route requires an authenticated user.
- Every workspace resource requires membership in that workspace.
- MVP membership role is OWNER; future roles can include EDITOR and VIEWER.
- Check authorization at the service/repository boundary, not only by hiding frontend buttons.
- Return a consistent 404 for inaccessible resources where revealing their existence would create an information leak.
- Test IDOR cases by attempting to access another user's resource IDs.

### 8.3 Session security

- Rotate or revoke sessions after password changes and suspicious events.
- Set session expiry and idle expiry deliberately.
- Rate-limit login and registration.
- Do not place bearer session tokens in localStorage.
- Never log cookie values or password input.

## 9. Secure outbound HTTP execution architecture

<aside>
⚠️

This is the highest-risk subsystem in DevAPI Studio. A public API testing platform can become an SSRF proxy if users can make the server call arbitrary internal addresses. Do not expose request execution to the public internet until the security controls and tests in this section are implemented.

</aside>

### 9.1 Execution pipeline

```mermaid
sequenceDiagram
  participant Browser
  participant API as Express API
  participant Auth as Auth and Workspace Check
  participant Prep as Request Preparation
  participant Guard as Destination Guard
  participant Upstream as External API
  participant DB as PostgreSQL

  Browser->>API: POST /api/executions
  API->>Auth: Authenticate and authorize
  Auth-->>API: Authorized user/workspace
  API->>Prep: Validate method, URL, headers, body and variables
  Prep->>Guard: Validate scheme, hostname, port and DNS
  Guard-->>Prep: Approved pinned destination
  Prep->>Upstream: Send request with timeout and size limits
  Upstream-->>Prep: Upstream status, headers and body
  Prep->>DB: Save sanitized run metadata
  Prep-->>API: Normalized response DTO
  API-->>Browser: Execution result
```

### 9.2 Request preparation

Before network access:

- Accept only HTTP and HTTPS schemes.
- Reject malformed URLs, embedded credentials and unsupported schemes.
- Normalize hostnames and ports.
- Resolve environment variables on the server; reject unresolved variables.
- Apply header allow/deny rules and remove hop-by-hop headers.
- Prevent users from overriding transport-managed headers such as Host where unsafe.
- Enforce method, body and content-type rules.
- Apply request body size limits.
- Do not forward browser cookies or internal application credentials.
- Apply a per-user execution rate limit and concurrency limit.

### 9.3 SSRF and DNS protections

Destination validation must defend against localhost, private networks, link-local addresses, multicast, reserved ranges and cloud metadata endpoints for both IPv4 and IPv6.

Required design:

1. Resolve the hostname using a controlled DNS resolver.
2. Validate every returned A and AAAA address against an explicit public-address allow policy; reject the destination if any answer is disallowed.
3. Pin the validated address for the actual outbound connection to reduce DNS time-of-check/time-of-use and rebinding risks.
4. Preserve the original hostname for TLS certificate verification and SNI.
5. Do not rely only on string checks such as rejecting `localhost`; IP literals, alternate encodings, IPv6 and DNS answers must also be checked.
6. Disable automatic redirects. Handle redirects manually, with a fresh complete validation and DNS pinning step for every redirect hop.
7. Limit redirect count and reject redirects to disallowed schemes, hosts or addresses.
8. Block access to cloud metadata IPs and provider-specific metadata hostnames.
9. Consider a dedicated egress proxy/firewall as a stronger deployment boundary before offering public multi-user access.

**Transport implementation note:** Node's global `fetch` is convenient, but secure DNS pinning and per-hop validation require control over the underlying connection. Encapsulate transport behind an interface and use an Undici dispatcher/connector with a controlled DNS lookup, or a dedicated egress proxy. Do not assume a preflight DNS lookup alone prevents DNS rebinding.

### 9.4 Resource limits

- Configurable request timeout with a conservative default and hard maximum.
- Maximum request body size.
- Maximum response body size; stop reading once exceeded.
- Maximum redirect count.
- Maximum concurrent outbound requests per user and globally.
- Per-user rate limits and abuse controls.
- Abort the underlying network operation when the client disconnects where feasible.
- Do not buffer unbounded response streams in memory.
- Normalize decompression behavior and enforce limits on the decompressed body too.
- Restrict or explicitly handle unsupported protocols and ports.

### 9.5 Response normalization

The execution module returns a normalized result:

```tsx
type ExecutionResult = {
  statusCode: number | null;
  statusText?: string;
  headers: Record<string, string>;
  bodyText?: string;
  bodyTruncated: boolean;
  durationMs: number;
  responseSizeBytes?: number;
  transportError?: {
    code: string;
    message: string;
  };
};
```

An HTTP 404 or 500 is still a successful transport operation and should be displayed as an HTTP response. DNS errors, connection failures and timeouts are transport failures. The UI must distinguish these cases.

Sanitize response headers before returning them. Do not expose internal transport details or secrets. Treat response content as untrusted: render text safely, pretty-print valid JSON as data, and never inject HTML from an upstream response into the application DOM.

### 9.6 Request execution endpoint

Proposed route:

```
POST /api/executions
Content-Type: application/json
```

Example request:

```json
{
  "workspaceId": "current-workspace",
  "request": {
    "method": "GET",
    "url": "{{baseUrl}}/users",
    "headers": [],
    "queryParams": [],
    "body": null
  },
  "environmentId": "selected-environment"
}
```

The authenticated session determines the user. The backend must verify that the user belongs to the supplied workspace and environment. Prefer deriving the workspace from a selected saved request or validated route context rather than blindly trusting a client-supplied identifier.

The execution route should return an execution ID and normalized result. History persistence must store sanitized metadata only.

## 10. Environment variables and secret management

### 10.1 Variable resolution

Support a consistent syntax such as `{{baseUrl}}` and `{{apiToken}}` in approved request fields.

Resolution order for the MVP:

1. Selected environment variables.
2. If no active environment is selected, unresolved placeholders remain errors.

Do not silently fall back to another environment. Report missing variable names without exposing secret values.

### 10.2 Secret storage

- Mark each environment variable as secret or non-secret.
- Encrypt secret values before database persistence using authenticated encryption such as AES-256-GCM.
- Keep the encryption key outside the database and source repository, supplied through deployment secrets.
- Include a key version identifier to support future key rotation.
- Decrypt only inside the server execution path when needed.
- Never return decrypted secret values in ordinary GET responses.
- Mask secret values in the UI; reveal only through an explicit, permission-checked action if that feature is later approved.
- Redact secrets from logs, error messages, history, exports and analytics.

A database backup without the encryption key should not reveal secret values. A compromised application process with access to the key remains a serious risk; limit access and rotate credentials when needed.

## 11. OpenAPI and documentation architecture

### 11.1 Source of truth

A DocumentationProject owns an OpenAPI 3.1 document. Store the validated document as JSONB and create immutable revisions when the user saves meaningful changes or imports a new version.

The reference viewer renders the OpenAPI document; it does not own the data and is not the editor/source of truth.

### 11.2 Import flow

1. User uploads or pastes JSON/YAML.
2. Enforce file size and parser limits.
3. Parse JSON/YAML without executing content.
4. Validate OpenAPI version and structural correctness.
5. Generate an import report: accepted, unsupported, warnings and errors.
6. Show a preview and require user confirmation.
7. Persist the validated document as a new revision in a database transaction.
8. Preserve original source or revision metadata when useful.

Do not silently discard unsupported OpenAPI constructs. The import report must identify any unsupported or partially supported content.

### 11.3 Export flow

- Read the selected saved revision.
- Validate it before export.
- Serialize to JSON or YAML.
- Set the correct content type and safe download filename.
- Do not include environment secrets, session credentials or private runtime history in an OpenAPI export.

### 11.4 Rendering

- Use the application's own reference viewer (section 11.5). It is built from the stored document and makes no request of its own.
- Render only a validated document belonging to the authorized documentation project.
- Escape and safely handle descriptions and examples.
- Public documentation publishing is not an MVP requirement; default documents remain private to their workspace.

### 11.5 Reference viewer (ADR-007)

The viewer is `client/src/features/documentation/viewer/`. It reads the stored revision through the existing export endpoint (no new server code) and turns it into plain data (`model/`), then shows that data (`components/`).

- **What it shows:** endpoints grouped by tag, each with description, parameters (path, operation and shared definitions merged), request body, responses with headers, examples (the ones the document gives, or a sample made from the schema and labelled as generated), schemas (nested, with required flags, enums, constraints, composition and named references), and authentication requirements with the scheme definitions. Search covers method, path, summary, operation id, tags and description; the place is kept in the address so it can be shared.
- **Untrusted input.** The document is read defensively and never assumed well formed: values are read only from a document's own properties (nothing from a prototype), text is shortened, schemas are shown to a bounded depth and size, a reference that points inside the document is followed once per path (a cycle becomes a link), and a reference that points anywhere else is reported and **never loaded**. A broken part is skipped and listed, not fatal.
- **Text only.** Every string from the document reaches the screen as a React text node. There is no raw-HTML rendering, no Markdown interpretation, no images from the document, and an address becomes a link only if it is a plain `http` or `https` address (opened with `noopener noreferrer nofollow`). A source-level test fails if the viewer code ever uses a raw-HTML API, `fetch`, a script, image, iframe or form element, or a style attribute.
- **No "Try it".** Nothing in the viewer sends a request to the API being documented. Sending stays on the server, behind the destination checks, limits and secret handling of the execution pipeline.
- **Reading layout:** three columns from 1280px (list, content, "On this page"), two from 1024px, one below. "On this page" is read from the page itself (elements with an id and a `data-toc` marker), so it always matches what is shown; the current part is found with the browser's own IntersectionObserver. Schemas and parameters are tables with expandable rows; examples are coloured with the tokenizer shared with the response viewer (`client/src/lib/json-tokens.ts`), with Copy (the browser clipboard, only the example text) and "Show all". No new dependency.
- **Limits:** 5000 endpoints, 2000 schemas, 400 schema nodes per view, 100 properties per object, 4000 characters per description.

## 12. Automated assertion architecture

### 12.1 Declarative assertions only

MVP assertions are structured data, not arbitrary JavaScript snippets.

Supported initial assertion types:

- Status code equals / not equals.
- Response duration below a threshold.
- Response body contains a string.
- JSON path equals an expected value.
- Response header exists / equals a value.

### 12.2 Evaluation pipeline

1. Execute the request through the same secured execution pipeline.
2. Receive a normalized response result.
3. Parse JSON only when content type/body permits.
4. Evaluate enabled assertions using allow-listed operators.
5. Produce one result per assertion.
6. Return pass/fail and a safe diagnostic message.
7. Store summary metadata without leaking request secrets or sensitive response values.

Never use `eval`, `new Function`, shell execution or arbitrary imported scripts for MVP assertions.

## 13. Application API design

All routes are versioned under `/api/v1` to allow future evolution.

| Method | Route | Purpose |
| --- | --- | --- |
| POST | /api/v1/auth/register | Register account |
| POST | /api/v1/auth/login | Create session |
| POST | /api/v1/auth/logout | Revoke session |
| GET | /api/v1/auth/me | Current user/session |
| PUT | /api/v1/auth/password | Change the password (asks for the current one; ends the other sessions) |
| PATCH | /api/v1/workspaces/:workspaceId | Rename the workspace (owner only) |
| PUT | /api/v1/workspaces/:workspaceId/folders/order | Set the order of all the folders in one place, in one transaction |
| PUT | /api/v1/workspaces/:workspaceId/requests/order | Set the order of all the requests in one place, in one transaction |
| GET | /api/v1/workspaces | List accessible workspaces |
| GET/POST | /api/v1/collections | List/create collections |
| GET/PATCH/DELETE | /api/v1/collections/:id | Read/update/delete collection |
| GET/POST | /api/v1/requests | List/create saved requests |
| GET/PATCH/DELETE | /api/v1/requests/:id | Read/update/delete saved request |
| POST | /api/v1/executions | Execute a configured request. If the request has `config.extract` rows and an environment is selected, the values they name are saved into that environment and the result lists a status per row (never a value) |
| POST | /api/v1/imports/postman | Create a new collection from a Postman collection file (all or nothing; scripts are never run) |
| GET | /api/v1/history | List sanitized request history |
| DELETE | /api/v1/history | Clear current workspace history |
| POST | /api/v1/auth/password-reset/request, /confirm | Ask for and use a one-time password link (the request answers the same for every address) |
| POST | /api/v1/auth/email-confirmation/request, /confirm | Send and use a one-time link that confirms the address |
| POST | /api/v1/auth/account/delete | Permanently delete the signed-in account (password and the word DELETE) |
| POST | /api/v1/auth/login/code, /login/code/resend | The second step of sign-in when two-step sign-in is on |
| GET, POST | /api/v1/auth/two-step, /start, /enable, /disable, /recovery-codes | Read and change two-step sign-in |
| GET/POST | /api/v1/environments | List/create environments |
| GET/PATCH/DELETE | /api/v1/environments/:id | Read/update/delete environment |
| POST | /api/v1/documentation | Create documentation project |
| GET/PATCH | /api/v1/documentation/:id | Read/update project metadata |
| POST | /api/v1/documentation/:id/import | Import OpenAPI document |
| GET | /api/v1/documentation/:id/openapi.json | Export OpenAPI JSON |
| GET | /api/v1/documentation/:id/openapi.yaml | Export OpenAPI YAML |
| POST | /api/v1/requests/:id/assertions | Create/update assertions |
| POST | /api/v1/requests/:id/test | Execute request and evaluate assertions |

Resource routes (collections, folders, requests, and later environments, documentation and history) are nested under `/api/v1/workspaces/:workspaceId/` (accepted 2026-11-27; the table above shows the short form). These are proposed routes, not all implemented endpoints. Every route needs a Zod input schema, authorization rule, response DTO and tests before implementation.

### 13.1 API response convention

Success response example:

```json
{
  "data": {
    "id": "resource-id",
    "name": "Example"
  }
}
```

Error response example:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "The request configuration is invalid.",
    "details": [
      {
        "field": "url",
        "message": "A valid HTTP or HTTPS URL is required."
      }
    ],
    "requestId": "correlation-id"
  }
}
```

Do not expose stack traces, SQL details, secret values or internal network topology in error responses. Keep validation details useful but safe.

### 13.2 HTTP status conventions

| Status | Meaning |
| --- | --- |
| 200 | Successful read/update/action |
| 201 | Resource created |
| 204 | Successful deletion with no body |
| 400 | Malformed request |
| 401 | Authentication required |
| 403 | Authenticated but not permitted |
| 404 | Resource missing or not visible to caller |
| 409 | Conflict |
| 422 | Semantically invalid configuration |
| 429 | Rate limit exceeded |
| 502 | Upstream transport/gateway failure where no HTTP response exists |
| 504 | Upstream timeout |
| 500 | Unexpected application error |

An upstream HTTP 4xx/5xx response should normally be represented inside the execution result, not converted into an application-level error status.

## 14. Security architecture checklist

| Area | Required control |
| --- | --- |
| Authentication | Strong password hashing, secure session cookie, expiry and revocation |
| Authorization | Workspace membership and resource ownership checks on every operation |
| SSRF | IP range checks, controlled DNS, connection pinning, manual redirect validation |
| Secrets | Authenticated encryption at rest, key outside database, redaction |
| Input validation | Zod schemas at API boundaries |
| SQL injection | Prisma parameterized operations; no unsafe query concatenation |
| XSS | Safe React rendering; never inject upstream HTML |
| CSRF | SameSite cookies, Origin validation and CSRF strategy |
| Abuse | Login/execution rate limits and concurrency quotas |
| Resource exhaustion | Request/response size limits, timeouts and bounded parsing |
| File import | File size limits, safe parsing and no execution of uploaded content |
| Logging | Structured logs with redaction and correlation IDs |
| Transport | HTTPS in production; verify upstream TLS certificates |
| Configuration | Secrets from environment/secret manager; validated config at startup |

Security review is a release gate for any internet-accessible request execution.

## 15. Error handling, logging and observability

### 15.1 Centralized error handling

Use typed application errors for validation, authentication, authorization, not-found, conflict, rate-limit, upstream transport and unexpected failures. A final Express error middleware converts them to the standard error response.

### 15.2 Logging

Use structured JSON logs in production and readable logs locally. Include:

- Timestamp and severity.
- Request/correlation ID.
- Route and operation name.
- Authenticated user/workspace identifiers where appropriate.
- Duration and outcome.
- Sanitized error code.

Never log passwords, cookies, Authorization headers, API keys, decrypted environment variables, raw request bodies by default, or full upstream response bodies.

### 15.3 Health checks

Provide:

- `GET /health/live`: process is running.
- `GET /health/ready`: process can reach required dependencies such as PostgreSQL.

Health endpoints must not disclose environment variables, connection strings or infrastructure details.

## 16. Deployment architecture

### 16.1 Local development

- React/Vite development server runs separately from Express.
- Vite proxies `/api` to Express to reduce CORS friction.
- PostgreSQL runs locally using a native installation or a local container if the developer already has Docker.
- Prisma migrations manage schema changes.
- `.env` files remain untracked; `.env.example` contains placeholder names only.

### 16.2 Initial production shape

```mermaid
flowchart TB
  USER[User Browser] --> HTTPS[HTTPS / Reverse Proxy]
  HTTPS --> WEB[Static React Build]
  HTTPS --> API[Express API]
  API --> DB[(Managed or Self-hosted PostgreSQL)]
  API --> OUT[Controlled Outbound Egress]
  OUT --> TARGET[Public External APIs]
  API --> LOG[Structured Application Logs]
```

For production, use HTTPS, secure cookies, restricted database network access, managed deployment secrets, database backups and an egress policy. The outbound egress layer should prevent access to private infrastructure even if application-level validation has a defect.

### 16.3 Environment configuration

Typical variables (names only; values must never be committed):

```
NODE_ENV
PORT
DATABASE_URL
SESSION_SECRET
ENCRYPTION_KEY
APP_ORIGIN
LOG_LEVEL
REQUEST_TIMEOUT_MS
MAX_REQUEST_BODY_BYTES
MAX_RESPONSE_BODY_BYTES
MAX_REDIRECTS
```

Validate configuration at startup and fail fast when required secrets or settings are missing or malformed. Do not silently use development secrets in production.

### 16.4 Backup and recovery

- Enable regular PostgreSQL backups before production use.
- Test restore procedures rather than assuming backups work.
- Back up encrypted data and protect encryption keys separately.
- Define a recovery point and recovery time objective before the app becomes business-critical.
- Keep database migrations version-controlled and deploy them deliberately.

## 17. Testing architecture

### 17.1 Test layers

| Layer | What to test | Tools |
| --- | --- | --- |
| Unit | Variable resolution, URL policy, encryption helpers, OpenAPI validation, assertion evaluator | Vitest |
| Integration | Routes, Prisma repositories, session handling, workspace authorization | Vitest + Supertest + test database |
| Frontend component | Request form, validation, loading/error/response states | React Testing Library + Vitest |
| End-to-end | Login, create collection, save request, execute against controlled test API, inspect response | Playwright (planned) |
| Security | SSRF, redirect abuse, DNS rebinding defenses, IDOR, secret leakage, oversized responses, rate limits | Automated security test suite |

### 17.2 Critical security test cases

- Reject `localhost`, loopback IPv4/IPv6 and private IP destinations.
- Reject link-local and cloud metadata destinations.
- Reject a public hostname if DNS resolves to a prohibited address.
- Verify the actual connection uses the validated/pinned address.
- Revalidate every redirect target and enforce a redirect limit.
- Reject non-HTTP(S) schemes and malformed URLs.
- Stop reading oversized responses and enforce timeouts.
- Verify a user cannot access another workspace's records by changing IDs.
- Verify secrets do not appear in logs, history, errors or exports.
- Verify arbitrary scripts are never evaluated.

Use controlled local test servers and deterministic fixtures. Security tests must not probe real third-party infrastructure without authorization.

## 18. Performance and scalability approach

MVP targets a single application process and a modest number of personal users. Optimize for correctness and safety before scale.

- Add indexes for ownership and common list/history queries.
- Paginate collections, requests and history.
- Bound response buffering and concurrency.
- Use TanStack Query caching for UI responsiveness, with explicit invalidation after mutations.
- Avoid N+1 database queries; use Prisma includes/selects deliberately.
- Measure slow routes and database queries before optimizing.
- Do not introduce Redis or a job queue in the MVP. Add them only if background jobs, distributed rate limiting, shared caching or multi-instance coordination becomes necessary.
- If request execution later needs stronger isolation, move it behind a dedicated worker/egress service with a strict network policy.

## 19. Key architecture decisions (proposed ADRs)

| ADR | Decision | Reason | Status |
| --- | --- | --- | --- |
| ADR-001 | Modular monolith, one repository | Simplifies learning, local development and deployment | Proposed |
| ADR-002 | React/TypeScript client and Express/TypeScript API | Familiar, maintainable full-stack stack | Proposed |
| ADR-003 | PostgreSQL + Prisma | Relational integrity and typed data access | Proposed |
| ADR-004 | Workspace-scoped data ownership | Safe multi-user foundation without building collaboration now | Proposed |
| ADR-005 | Cookie-based server sessions | Avoids storing long-lived auth tokens in browser storage | Proposed |
| ADR-006 | OpenAPI 3.1 as documentation source of truth | Interoperability and import/export | Proposed |
| ADR-007 | Own React reference viewer instead of Scalar | A document is untrusted input and the app must not send requests from the browser. Scalar is a ~52 MB Vue application with its own request client, AI chat and outside calls; locking it down would mean verifying it option by option. An own viewer needs no new dependency and can be proven safe by tests | **Accepted 2026-11-28** (supersedes the Scalar proposal) |
| ADR-008 | Declarative assertions only | Avoids arbitrary code execution in MVP | Proposed |
| ADR-009 | Controlled outbound HTTP transport | SSRF and resource-exhaustion risk reduction | Proposed |
| ADR-010 | No Redis, queue or microservices initially | Avoid premature infrastructure complexity | Proposed |
| ADR-011 | Textarea first; Monaco/CodeMirror later | Keep initial UI small and dependency footprint low | Proposed |

An ADR becomes **Accepted** only after the user reviews and confirms it. Do not treat proposed architecture decisions as already implemented.

## 20. MVP implementation sequence

| Phase | Deliverable | Completion evidence |
| --- | --- | --- |
| 0. Foundation | Git repository, client/server setup, TypeScript, lint/test scripts, validated configuration | Both apps start; checks run |
| 1. Database and identity | PostgreSQL, Prisma schema/migrations, user, session, personal workspace | Registration/login/session tests pass |
| 2. Collections and saved requests | CRUD, folders, workspace authorization | Data persists; IDOR tests pass |
| 3. Request builder | Method, URL, query, headers, JSON body, environment selection | Frontend validation and editor state work |
| 4. Secure execution engine | URL policy, controlled DNS/transport, timeouts, size limits, redirect checks | SSRF and execution tests pass |
| 5. Response and history | Normalized response viewer and sanitized history | HTTP errors distinct from transport errors |
| 6. Environments and secrets | Variable resolution, encrypted secret storage | Secrets stay out of logs and responses |
| 7. Documentation | OpenAPI 3.1 storage, validation, import/export, reference viewer | Round-trip and renderer tests pass |
| 8. Assertions | Declarative assertion editor and evaluator | Pass/fail results are correct |
| 9. Hardening | E2E, security review, CI, backups and deployment | MVP acceptance criteria satisfied |

**Implementation rule:** complete and test one phase before adding the next. The request execution engine must not be exposed publicly before Phase 4 security acceptance tests pass.

## 21. Explicitly deferred decisions and features

These are not blockers for the first local MVP:

- Team collaboration and detailed workspace roles.
- OAuth provider login and OAuth authorization flows for target APIs.
- Public documentation publishing and custom domains.
- Scheduled monitoring and background jobs.
- Redis, queues and distributed execution workers.
- WebSocket, GraphQL, gRPC and load testing.
- Mock servers and generated SDKs.
- Monaco Editor; use a textarea first.
- Billing, usage metering and organization administration.
- Multi-region deployment and advanced observability platforms.

Revisit a deferred item only when a concrete requirement justifies it.

## 22. Open questions to resolve before production

1. What exact public-user model and usage limits will be required if the app is opened beyond personal use?
2. Will public documentation ever be supported, and what access-control model should it use?
3. What response-body retention policy is appropriate for users who may send confidential API data?
4. Will a dedicated egress proxy be required before allowing arbitrary external users to execute requests?
5. Which hosting provider and database backup strategy will be selected?

These questions do not block local development, but the SSRF/egress and secret-retention decisions must be resolved before public launch.

## 23. Architecture acceptance checklist

- [ ]  Frontend and backend boundaries are clear and API communication is documented.
- [ ]  Backend is organized into domain modules with defined responsibilities.
- [ ]  All persisted user data is workspace-scoped.
- [ ]  Authentication and authorization are enforced server-side.
- [ ]  Database relationships, indexes and deletion behavior are reviewed.
- [ ]  Secrets are encrypted at rest and redacted everywhere else.
- [ ]  Request execution uses controlled DNS/transport and redirect validation.
- [ ]  Request/response sizes, timeouts, concurrency and rate limits are enforced.
- [ ]  OpenAPI 3.1 is the documentation source of truth.
- [x]  The reference viewer is our own code (no hosted or third-party renderer) and only shows documents the signed-in workspace member can read.
- [ ]  Assertions are declarative and do not execute arbitrary code.
- [ ]  Error handling, logging and health checks are defined.
- [ ]  Unit, integration, frontend, E2E and security test plans exist.
- [ ]  Local and production deployment shapes are documented.
- [ ]  Proposed ADRs are reviewed before being marked accepted.

## 24. Relationship to the SRS

This architecture document translates the requirements in the parent SRS into a proposed technical design. The SRS defines **what** DevAPI Studio must do; this document proposes **how** the MVP should be structured to do it.

If a requirement changes, update the SRS and review the affected architecture sections. If an architectural decision changes, record the reason in the ADR table and update the relevant diagrams and implementation plan.

**Next engineering milestone:** review this architecture, confirm the proposed decisions, then create the initial repository and database design. Do not start by implementing the full request execution feature; establish the foundation and data ownership rules first.

## 25. Implementation conventions and document ownership

The repository will follow a **feature-first modular structure**. Each business feature owns its routes, controllers, schemas, services, repositories, DTOs and tests as needed. Shared utilities are reserved for cohesive reusable functions; feature-specific business rules stay inside the owning module.

- Use explicit TypeScript imports and exports, with deliberate public module interfaces.
- Avoid duplicated implementations, but do not create abstractions before shared behavior is understood.
- Keep environment parsing and application configuration centralized in a validated config module.
- Use one centralized backend logger; do not scatter direct `console.log` calls through feature code.
- Keep Express transport concerns at the route/controller boundary; services should remain independently testable.
- Follow the full naming, validation, error handling, database, security, testing and Definition of Done rules in [rules.md — Coding Rules](https://app.notion.com/p/rules-md-Coding-Rules-4247dac41f068101a6c2ceb6f1a95d84?pvs=21).
- Follow the interaction and visual direction in [design.md — UI/UX Direction](https://app.notion.com/p/design-md-UI-UX-Direction-4247dac41f068117b13fef6f0cc9ec94?pvs=21).

The architecture document defines system boundaries and technical structure. The coding rules document defines day-to-day implementation standards. If either changes, update the other only where the system design itself is affected.

## Feature module structure: routes, handlers and services

Each backend feature/domain must be a self-contained module with its own route definitions, handlers/controllers, services, validation schemas, and repository/data-access files where needed. Feature-specific types, DTOs, constants and tests should live with that feature rather than in global catch-all folders.

Example layout:

```
server/src/modules/
  collections/
    collections.routes.ts
    collections.handler.ts
    collections.service.ts
    collections.repository.ts
    collections.schema.ts
    collections.types.ts
    collections.test.ts
  requests/
    requests.routes.ts
    requests.handler.ts
    requests.service.ts
    requests.repository.ts
    requests.schema.ts
    requests.types.ts
    requests.test.ts
  environments/
    environments.routes.ts
    environments.handler.ts
    environments.service.ts
    environments.repository.ts
    environments.schema.ts
    environments.types.ts
    environments.test.ts
```

Not every feature must contain every file on day one. Add a repository when data-access logic warrants it; add types or tests as the feature requires. Avoid empty boilerplate files.

### Responsibilities and request flow

1. **Routes:** declare HTTP method/path, attach authentication/authorization middleware and connect the endpoint to its handler. Keep routes thin.
2. **Handler/controller:** read validated request input, call the service, choose the HTTP status and response shape. Do not put business rules or Prisma queries here.
3. **Validation schema:** validate params, query strings and request bodies at the boundary (Zod). Infer TypeScript types from schemas where practical.
4. **Service:** implement feature business rules and coordinate work. It should not depend on Express request/response objects.
5. **Repository:** encapsulate Prisma/database queries when useful; enforce query scoping inputs and keep persistence details out of business logic.
6. **Types/DTOs:** define feature-specific internal and API-facing shapes without leaking database models directly to the client.
7. **Tests:** keep unit/integration tests close to the feature or in a clearly mapped test directory.

Request flow: `route → middleware → handler → service → repository → database`; the response returns through the handler. A service may call another module only through that module's intentional public interface, not by reaching into its internal files.

### Module boundaries and shared code

- Each module exposes a small public interface through an `index.ts` only when other modules need to consume it; avoid barrel exports that create circular dependencies.
- Use explicit imports/exports and keep internal implementation files private to the module.
- Put genuinely cross-feature, cohesive code in `shared/` (for example, common HTTP response types or reusable validation helpers). Do not move feature-specific business logic into shared utilities.
- Keep cross-cutting concerns such as config, logger, error handling, database client and middleware in dedicated application-level locations.
- Do not create abstractions solely to avoid a few repeated lines; extract code when the behavior is genuinely shared and its contract is clear.