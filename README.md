# DevAPI Studio

A web app for composing and sending HTTP requests, organizing them into collections and environments, documenting APIs with OpenAPI 3.1, and running basic assertions on responses.

**Status:** Phases 0 to 5 built: foundation, accounts and sign-in, collections, folders, saved requests, the request builder, a secure server-side request engine (off by default in production), a Send button with a response viewer, sanitized request history, and environments with `{{variables}}` and encrypted secret variables. OpenAPI 3.1 import, revisions and export (UI not yet linked from the app shell). Declarative assertions with a Tests tab, an own reference viewer for imported OpenAPI documents, and a structured Auth tab are built. Next: a real-browser check, the end-to-end tests and the deployment checklist.

## Project documents

- [docs/prd.md](docs/prd.md): product requirements
- [docs/architecture.md](docs/architecture.md): system design
- [docs/rules.md](docs/rules.md): coding standards
- [docs/design.md](docs/design.md): UI/UX direction
- [docs/tasks.md](docs/tasks.md): backlog and progress
- [docs/memory.md](docs/memory.md): project context
- [AGENTS.md](AGENTS.md): rules for AI coding agents

## Requirements

- Node.js 26 (see `.nvmrc`) and npm
- A PostgreSQL database. Development uses a hosted Supabase project (use its **Session pooler** connection string).

## Layout

- `client/`: React + TypeScript + Vite + Tailwind frontend
- `server/`: Express + TypeScript backend, organized by feature in `src/modules/`
- `docs/`: project documentation

## Setup

```bash
npm install
cp server/.env.example server/.env   # then set DATABASE_URL and ENCRYPTION_KEY (never commit this file)
npm run db:migrate -w server        # apply database migrations
npm run dev -w server                # API on http://localhost:3001
npm run dev -w client                # app on http://localhost:5173 (proxies /api to the API)
```

The server refuses to start if its environment configuration is missing or invalid.

`ENCRYPTION_KEY` is required: it encrypts saved credentials. Generate one with
`node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`, and **back it up**: if it is
lost, saved credentials cannot be recovered. See [docs/secrets-management.md](docs/secrets-management.md).
Sending requests to other servers is on in development and **off in production** until it is deliberately
enabled; see [docs/threat-model-execution.md](docs/threat-model-execution.md).

## Scripts (run from the repo root)

| Command                | What it does                                   |
| ---------------------- | ---------------------------------------------- |
| `npm run check`        | Format check, lint, type-check and tests       |
| `npm run build`        | Production build of client and server          |
| `npm run lint`         | ESLint                                         |
| `npm run format:check` | Prettier check (use `npm run format` to apply) |
| `npm test`             | Vitest in both workspaces                      |

Health checks: `GET /api/v1/health/live` and `GET /api/v1/health/ready` (checks the database).

Tests run against the database in `DATABASE_URL` and delete the users they create. Use a development database, never a production one.
