> **Project workspace:** DevAPI Studio
**Working filename:** `prd.md`
**Document role:** Product requirements and MVP source of truth
**Status:** Baseline drafted; review required before implementation
> 

## Product brief

DevAPI Studio is an independent API documentation and testing workspace for developers and QA engineers. Its core promise is to bring request composition, execution, response inspection, reusable collections, environment configuration, API documentation and basic assertions into one focused application.

### Product outcomes

- Make it easy to compose, send and inspect HTTP requests.
- Keep commonly used requests organized and reusable.
- Make environment switching and credential handling safer.
- Create portable API documentation using OpenAPI 3.1.
- Validate endpoint behavior through simple repeatable assertions.

### MVP success criteria

A user can register, create a personal workspace, save a request, execute a permitted public HTTP endpoint safely, inspect its response, document an endpoint, import/export a supported OpenAPI document and run basic assertions. All user data must be access-controlled and secrets must not leak through logs or history.

### Product boundaries

The MVP is a single-user-per-workspace experience. Team collaboration, public documentation hosting, monitoring, load testing, mock servers, WebSocket/GraphQL testing, billing and AI-generated documentation are deferred.

### Project document map

- [architecture.md — Project Architecture](https://app.notion.com/p/architecture-md-Project-Architecture-4247dac41f0681e99007d5fbd83d337f?pvs=21)
- [rules.md — Coding Rules](https://app.notion.com/p/rules-md-Coding-Rules-4247dac41f068101a6c2ceb6f1a95d84?pvs=21)
- [design.md — UI/UX Direction](https://app.notion.com/p/design-md-UI-UX-Direction-4247dac41f068117b13fef6f0cc9ec94?pvs=21)
- [tasks.md — Tasks & Progress](https://app.notion.com/p/tasks-md-Tasks-Progress-4247dac41f068124a3f0c76f289e7321?pvs=21)
- [memory.md — Project Context](https://app.notion.com/p/memory-md-Project-Context-4247dac41f068113ba4df4c860588c60?pvs=21)

---

**Version:** 1.0
**Status:** Proposed baseline for the MVP
**Project type:** Independent web application
**Audience:** Developers, QA engineers, technical leads and learners

## 1. Introduction

### 1.1 Purpose

DevAPI Studio is a web-based API documentation and testing platform. It brings API request construction, HTTP execution, response inspection, request organization, environment configuration, OpenAPI documentation and basic automated assertions into one application.

### 1.2 Problem statement

Developers often switch between separate tools to send HTTP requests, inspect responses, maintain API documentation, organize reusable requests and validate endpoint behavior. DevAPI Studio aims to provide a focused, integrated workflow for these activities.

### 1.3 Target users

- Backend developers testing endpoints.
- Frontend developers exploring and integrating APIs.
- QA engineers validating endpoint behavior.
- Technical leads reviewing API contracts.
- Students learning HTTP, REST and API testing.

### 1.4 Objectives

- Send and inspect HTTP requests.
- Save and organize requests into collections and folders.
- Reuse authentication and environment variables.
- Create and view API documentation.
- Import and export OpenAPI specifications.
- Create and run basic automated assertions.
- Provide a maintainable, secure full-stack architecture.

## 2. Scope

### 2.1 MVP scope

FR-01 dashboard and navigation; FR-02 request builder; FR-03 backend request execution; FR-04 response viewer; FR-05 collections and folders; FR-06 environments and variables; FR-07 authentication helpers; FR-08 API documentation; FR-09 OpenAPI import/export; FR-10 basic automated tests; FR-11 request history; FR-12 basic user authentication and ownership.

### 2.2 Out of scope for MVP

Team collaboration, live collaborative editing, scheduled monitoring, advanced load testing, mock servers, WebSocket and GraphQL testing, AI-generated documentation, public API marketplace, and advanced organization billing.

## 3. Users and roles

- **Registered user:** owns and manages personal workspaces, collections, requests, environments, documentation and tests.
- **Platform admin:** manages user accounts and platform-level configuration.
- The first local prototype may use one developer account, but data ownership must be designed so multi-user access can be added safely.

## 4. Functional requirements

### FR-01 Dashboard and navigation

The system shall provide navigation to workspaces, collections, request builder, documentation, environments, history and settings. The dashboard shall show recent requests and accessible collections. Empty states shall explain how to create the first item.

**Acceptance:** A user can navigate to each MVP module and create their first collection/request without using database tools.

### FR-02 API request builder

The system shall allow a user to configure:

- HTTP methods: GET, POST, PUT, PATCH, DELETE, HEAD and OPTIONS.
- Target URL.
- Query parameters as key/value pairs with enable/disable controls.
- Headers as key/value pairs with enable/disable controls.
- Request body types: none, JSON, raw text and form URL-encoded. Multipart form data may be added after the initial request flow.
- Authentication settings.
- Request timeout.
- Optional request description.

The UI shall validate obvious input errors before sending. The request shall be saveable and editable.

**Acceptance:** A user can configure and send a GET request and a JSON POST request, save each, reopen it and see the saved configuration.

### FR-03 HTTP request execution

The backend shall execute requests on behalf of the authenticated user and return the upstream status, response headers, response body, duration and relevant transport errors. It shall preserve supported HTTP methods and request data. It shall enforce timeouts and response-size limits.

The backend must not blindly proxy arbitrary destinations. It must validate URL schemes and resolved IP addresses, block loopback/private/link-local/multicast/reserved ranges and cloud metadata destinations, re-check DNS resolution to mitigate DNS rebinding, restrict redirects or revalidate every redirect target, and prevent access to internal services. Only HTTP and HTTPS are supported in the MVP.

**Acceptance:** A valid public test endpoint returns an inspectable response; unreachable hosts, invalid URLs, disallowed destinations and timeouts produce clear errors without exposing server internals.

### FR-04 Response viewer

The response panel shall display:

- HTTP status code and status text.
- Response duration.
- Response size where measurable.
- Response headers.
- Response body.
- Pretty-printed JSON when valid.
- Raw/text view for non-JSON content.
- Copy response body action.
- Clear distinction between HTTP error responses (e.g. 404) and transport failures (e.g. DNS failure or timeout).

**Acceptance:** A user can inspect status, headers and body for JSON and plain-text responses; invalid JSON is displayed safely as text.

### FR-05 Collections and folders

Users shall create, rename and delete collections and nested folders. They shall save requests into a collection/folder, reorder or move them, duplicate requests and delete requests. Collection ownership shall be enforced by the backend.

**Acceptance:** A saved request remains available after refresh and can be moved, duplicated, edited and deleted by its owner.

### FR-06 Environments and variables

Users shall create environments such as Local, Development and Staging. Each environment shall contain key/value variables. Requests shall support variable substitution in URLs, headers, query parameters and supported body fields, using an explicit syntax such as {{baseUrl}} and {{apiToken}}. The active environment shall be visible.

Secret values shall be masked in the UI and protected at rest where feasible. Secrets must never be included in logs, exported unintentionally, or returned in full to unauthorized clients.

**Acceptance:** Switching from Local to Development changes the resolved base URL without manually editing each request; unresolved variables produce a clear warning.

### FR-07 Authentication helpers

The request builder shall support:

- No authentication.
- Bearer token.
- Basic authentication.
- API key in header or query parameter.

Credentials shall be transmitted only over HTTPS when targeting remote services, masked in the interface, excluded from logs and protected from accidental export. OAuth 2.0 flows may be considered after MVP.

**Acceptance:** A user can configure a bearer token and send an authenticated request; the token is not visible in application logs.

### FR-08 API documentation

Users shall create documentation projects and define API endpoints with:

- Name and description.
- HTTP method and path.
- Tags or groups.
- Path/query parameters.
- Request headers.
- Request body schema and examples.
- Response status codes, schemas and examples.
- Authentication requirements.

Documentation shall be rendered in a readable reference interface. Where possible, endpoint definitions shall be reusable in the OpenAPI specification rather than maintained in two unrelated formats.

**Acceptance:** A user can create an endpoint definition and view its rendered documentation with parameters and request/response examples.

### FR-09 OpenAPI import and export

The system shall import valid OpenAPI JSON or YAML documents, validate the specification, show actionable errors and convert supported paths, operations, parameters, request bodies, responses, schemas and security schemes into internal documentation records. The system shall export documentation projects as OpenAPI JSON and YAML.

The MVP shall target OpenAPI 3.1.0. Unsupported or partially supported constructs must be reported; the application must not silently discard them.

**Acceptance:** A supported OpenAPI document can be imported and exported with its supported paths, methods, schemas and security definitions preserved.

### FR-10 Automated API tests

Users shall attach assertions to saved requests. Initial assertions shall include:

- Status code equals/does not equal a value.
- Response time is below a configured threshold.
- Response body contains a value.
- JSON path value equals an expected value.
- Response header exists or equals an expected value.

The system shall execute assertions after a request and show pass/fail results with readable messages. Test scripts must run in a constrained environment; arbitrary server-side code execution is not permitted.

**Acceptance:** A user can save at least two assertions, run the request and see individual pass/fail outcomes.

### FR-11 Request history

The system shall maintain a configurable history of executed requests, including method, sanitized URL, timestamp, status, duration and request reference where available. Sensitive headers, tokens, cookies and secret variable values must be redacted. Users shall be able to clear their history.

**Acceptance:** A user can view recent request runs and inspect non-sensitive execution metadata without seeing stored secrets.

### FR-12 Authentication and data ownership

The application shall support user registration/login or a secure single-user local mode for early development. All user-owned records shall be scoped to the authenticated user. Authorization checks shall be enforced on the backend for every read, update and delete operation.

**Acceptance:** One user cannot access another user's collections, requests, environments or documentation by changing an identifier in an API call.

## 5. Core user workflows

### Workflow A: Send an API request

1. User opens the request builder.
2. Selects method and enters URL.
3. Adds query parameters, headers, authentication or body.
4. Selects an environment if needed.
5. Clicks Send.
6. Backend validates and executes the request safely.
7. UI displays status, duration, headers and response body.
8. User saves the request into a collection.

### Workflow B: Document an API

1. User creates a documentation project.
2. Adds an endpoint and its method/path.
3. Defines parameters, request body and response schemas.
4. Adds examples and authentication requirements.
5. Previews the rendered documentation.
6. Exports an OpenAPI specification.

### Workflow C: Import OpenAPI

1. User selects an OpenAPI JSON/YAML file.
2. System parses and validates it.
3. System reports errors and unsupported constructs.
4. User reviews the import summary.
5. User confirms import.
6. System creates or updates the documentation project without silently overwriting existing work.

### Workflow D: Run automated tests

1. User opens a saved request.
2. Adds assertions.
3. Runs the request.
4. System evaluates assertions against the response.
5. UI displays pass/fail outcomes and diagnostic messages.

## 6. Non-functional requirements

### NFR-01 Security

- Validate and sanitize all user input.
- Use parameterized database queries through the ORM.
- Protect against SQL injection, XSS, CSRF where applicable, broken access control and SSRF.
- Apply secure password hashing if passwords are stored.
- Keep secrets out of logs, error messages and client-side bundles.
- Apply rate limits to authentication and request execution.
- Set request and response size limits.
- Use secure HTTP headers and HTTPS in production.
- Do not disable TLS certificate validation for upstream requests.
- Never expose internal stack traces to end users.

### NFR-02 Performance

- Normal application pages should remain responsive under ordinary development workloads.
- Request execution shall have configurable timeouts.
- Large response bodies shall be limited and handled without freezing the UI.
- Response duration shall be measured consistently and displayed in milliseconds.

### NFR-03 Reliability

- Errors shall be handled centrally and returned in a consistent format.
- A failed upstream request shall not crash the application server.
- Database changes shall use appropriate transactions.
- The UI shall distinguish upstream HTTP errors from application and network errors.

### NFR-04 Usability

- The interface shall be responsive for desktop and tablet.
- Request configuration and response inspection shall be easy to access.
- Loading, empty, success and error states shall be visible.
- Destructive actions shall require confirmation where appropriate.

### NFR-05 Maintainability

- Use modular frontend and backend architecture.
- Use TypeScript strict mode.
- Validate request and response data at system boundaries.
- Maintain automated tests for critical business logic.
- Keep API contracts and documentation version-controlled.
- Use environment variables for deployment configuration.

### NFR-06 Compatibility

- Support current stable versions of major Chromium-based browsers and Firefox.
- Support JSON and text response formats in the MVP.
- Support OpenAPI 3.1.0 as the initial specification target.

## 7. Proposed technology stack

| Layer | Technology |
| --- | --- |
| Frontend | React + TypeScript |
| Styling | Tailwind CSS |
| Routing | React Router |
| Server state | TanStack Query |
| Backend | Node.js + Express + TypeScript |
| Database | PostgreSQL |
| ORM | Prisma |
| Validation | Zod |
| HTTP execution | Node.js native fetch or a carefully configured HTTP client |
| API specification | OpenAPI 3.1 |
| Documentation renderer | Own React reference viewer (architecture ADR-007); Scalar was considered and not used |
| Code editor | Monaco Editor |
| Automated tests | Vitest + Supertest |
| Version control | Git + GitHub |
| CI | GitHub Actions |

All core dependencies are available as free/open-source software. Hosting, domain names, managed databases and some optional third-party services may cost money. No paid subscription is required for local MVP development.

## 8. High-level architecture

- React frontend communicates with the application's Express API.
- Express authenticates the user and enforces ownership and permissions.
- Request execution service validates destination URLs and safely performs outbound HTTP requests.
- PostgreSQL stores users, workspaces, collections, requests, environments, documentation and test definitions.
- OpenAPI service imports, validates and exports API specifications.
- Test runner evaluates a restricted set of assertions against responses.
- Documentation renderer displays the saved API definitions.

The application backend must never become an unrestricted public proxy. Outbound request execution is a high-risk feature and must be secured before exposing the application to other users or the internet.

## 9. Proposed data model

Core entities and relationships:

- **User:** account identity and authentication details.
- **Workspace:** belongs to a user; contains project resources.
- **Collection:** belongs to a workspace; groups requests.
- **Folder:** optional nested organization inside a collection.
- **Request:** method, URL template, headers, parameters, body, auth configuration and description.
- **Environment:** named set of variables belonging to a workspace.
- **RequestRun:** sanitized execution metadata and result summary.
- **DocumentationProject:** API documentation project and specification metadata.
- **Endpoint:** method, path, description, tags and operation details.
- **TestSuite:** groups assertions or test cases.
- **Assertion:** assertion type, target and expected value.

All user-owned records must have ownership relationships enforced in the backend. The exact schema and indexes will be finalized during database design.

## 10. API design for our own backend

Illustrative application endpoints:

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | /api/auth/register | Register |
| POST | /api/auth/login | Login |
| GET | /api/collections | List collections |
| POST | /api/collections | Create collection |
| GET | /api/requests/:id | Get saved request |
| POST | /api/requests | Save request |
| PATCH | /api/requests/:id | Update request |
| DELETE | /api/requests/:id | Delete request |
| POST | /api/execute | Execute configured request |
| GET | /api/environments | List environments |
| POST | /api/environments | Create environment |
| POST | /api/openapi/import | Import specification |
| GET | /api/docs/:id/openapi.json | Export specification |
| POST | /api/tests/:requestId/run | Run request assertions |
| GET | /api/history | View request history |

These are proposed routes, not existing APIs. Their request/response schemas, status codes and authorization rules will be documented before implementation.

## 11. Error handling

The application shall provide consistent, safe error responses.

Examples:

- 400: Invalid input or malformed request configuration.
- 401: Authentication required.
- 403: User lacks permission.
- 404: Resource not found.
- 409: Conflict, such as duplicate resource where prohibited.
- 422: Valid JSON but invalid semantic configuration.
- 429: Rate limit exceeded.
- 502: Upstream server or gateway failure.
- 504: Upstream request timeout.
- 500: Unexpected internal error.

The UI shall show a useful message and, where safe, a correlation/request ID. Sensitive details and internal stack traces must not be exposed.

## 12. Security and privacy requirements

This section is mandatory because the product sends outbound HTTP requests and handles credentials.

- Block localhost, private, link-local, multicast, reserved and metadata IP ranges.
- Validate DNS results and revalidate redirect destinations.
- Allow only HTTP and HTTPS schemes.
- Set strict timeouts and response-size limits.
- Restrict supported ports where appropriate.
- Apply per-user rate limits and request quotas.
- Redact Authorization, Cookie, API key and secret values from logs/history.
- Encrypt stored secrets at rest using a managed or securely configured encryption key; never commit keys to source control.
- Protect session cookies and authentication endpoints.
- Enforce ownership checks on every resource operation.
- Keep audit-relevant events without retaining unnecessary sensitive payloads.
- Do not run arbitrary imported scripts or user-provided code on the server.

Security tests must be completed before enabling public access to the request execution feature.

## 13. Acceptance criteria for MVP completion

The MVP is considered complete when:

1. A user can access the application and navigate its modules.
2. A user can send GET, POST, PUT, PATCH and DELETE requests.
3. Query parameters, headers, authentication and JSON bodies work correctly.
4. Response status, headers, body and duration are displayed.
5. Requests can be saved, edited, duplicated and deleted.
6. Collections and environments persist after refresh.
7. Environment variables resolve correctly.
8. API documentation can be created and rendered.
9. Supported OpenAPI 3.1 JSON/YAML files can be imported and exported.
10. Basic automated assertions can be saved and executed.
11. Request history is available with sensitive values redacted.
12. Backend authorization prevents cross-user access.
13. Request execution security controls pass the defined SSRF and resource-limit tests.
14. Critical frontend and backend functionality has automated test coverage.

## 14. Development milestones

### Milestone 1 — Foundation

- Repository and project structure.
- React and Express setup.
- TypeScript configuration.
- PostgreSQL connection.
- Authentication, server-side sessions and personal workspace ownership (accepted decision, 2026-11-27: protected features are never built on a placeholder identity).
- Initial dashboard.

### Milestone 2 — Request engine

- Request builder.
- HTTP execution service.
- Response viewer.
- Timeout and error handling.
- SSRF protection.

### Milestone 3 — Organization

- Collections and folders.
- Saved requests.
- Environments and variables.
- Authentication helpers.
- Request history.

### Milestone 4 — Documentation

- Documentation projects.
- Endpoint definitions.
- Request/response schemas.
- OpenAPI import/export.
- Interactive documentation rendering.

### Milestone 5 — Automated testing

- Assertion definitions.
- Test runner.
- Pass/fail reporting.
- Automated regression tests.

### Milestone 6 — Hardening and release

- Authentication and authorization hardening (CSRF review, rate limits, session expiry review).
- Security testing.
- Performance and reliability checks.
- CI pipeline.
- Deployment preparation.

## 15. Testing strategy

- **Unit tests:** URL validation, variable resolution, authentication configuration, OpenAPI conversion and assertion evaluation.
- **Integration tests:** Express routes, database operations, authorization and request execution.
- **Frontend tests:** Request builder interactions, response viewer and validation states.
- **End-to-end tests:** Complete workflows such as saving a request and executing it.
- **Security tests:** SSRF attempts, redirect abuse, unauthorized resource access, secret leakage, oversized bodies and rate-limit behavior.
- **Regression tests:** Run critical tests on every pull request using GitHub Actions.

Use controlled local test servers and mock upstream responses where possible. Do not use production credentials or send uncontrolled tests to third-party APIs.

## 16. Assumptions and constraints

- The first release is a learning and portfolio project.
- Initial development and testing will happen locally.
- The MVP focuses on REST over HTTP/HTTPS.
- OpenAPI 3.1 is the initial specification format.
- The project will use free/open-source dependencies.
- Production deployment is a later milestone.
- No existing MOB production credentials, data or infrastructure are required.
- Team use and multi-user collaboration are future extensions, not assumptions for the MVP.

## 17. Risks and mitigations

| Risk | Mitigation |
| --- | --- |
| SSRF through request execution | Strict destination and redirect validation |
| Secret leakage | Redaction, encryption and restricted access |
| OpenAPI import complexity | Define supported constructs and report unsupported features |
| Large API responses | Response-size limits and safe rendering |
| Scope becoming too large | Enforce MVP priorities |
| Outdated documentation | Keep specification version-controlled |
| Cross-user data exposure | Backend ownership checks and authorization tests |

## 18. Definition of Done

A feature is complete only when:

- Its acceptance criteria pass.
- Input validation and error handling exist.
- Authorization and security implications have been reviewed.
- Relevant automated tests pass.
- The UI has loading, empty and error states where applicable.
- The feature is documented.
- Code is committed to Git with a meaningful commit message.

## 19. Final product vision

DevAPI Studio will become a single workspace where developers can build, organize, document, execute and test APIs.

The first goal is not to compete with every feature in Swagger or Postman. It is to build a reliable, useful API engineering tool that demonstrates professional full-stack development practices.

**Implementation rule:** Complete and verify one milestone before moving to the next. Do not treat proposed future features as completed requirements for the MVP.

[architecture.md — Project Architecture]

[rules.md — Coding Rules]
[design.md — UI/UX Direction]

[tasks.md — Tasks & Progress]

[memory.md — Project Context]

### Backend module organization requirement

The backend shall use feature-based modules. Each feature owns its route definitions, handlers/controllers, services, validation schemas, feature-specific types/DTOs, repository/data-access layer where appropriate, and tests. The intended request flow is `route → middleware → handler → service → repository → database`. Routes and handlers remain thin; business rules belong in services; persistence belongs in repositories or a clearly isolated data-access layer. Shared utilities are reserved for genuinely reusable cohesive functions, while config, logging, database client and error handling remain centralized cross-cutting infrastructure.

Senior Engineering Review — 2026-11-26