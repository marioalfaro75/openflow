# OpenFlow

Open-source Enterprise Service Management (ESM) platform — an alternative to ServiceNow.

## Features

- **Incident Management** — State machine workflow (new, in progress, on hold, resolved, closed), auto-numbering, priority matrix (urgency x impact), SLA tracking
- **CMDB** — Configuration item management with relationships and class-specific attributes
- **Knowledge Base** — Article authoring, publishing workflow, full-text search, helpful voting
- **Workflow Engine** — Trigger-based automation (on create, update, state change) with configurable actions (assign, notify, set field, change state)
- **Notifications** — In-app and email channels with templates for assignment, state changes, SLA warnings
- **Reporting** — Incident summary, MTTR trends, SLA compliance, breakdowns by priority and category
- **Employee Portal** — Mobile-first self-service: submit requests, track tickets, browse knowledge base
- **Admin Console** — User, team, role, and SLA policy management
- **Command Palette** — Cmd+K global search across incidents, CIs, and articles
- **Multi-tenant** — Row-level security with tenant-scoped queries throughout
- **GraphQL Gateway** — Alternative API with GraphiQL explorer
- **AI Ready** — LiteLLM gateway scaffold with mock classification and semantic search

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Monorepo | Nx + pnpm |
| Backend | TypeScript, Fastify v5, Drizzle ORM |
| Frontend | React 19, Vite 6, Tailwind CSS v4, Radix UI |
| Database | PostgreSQL 16 (TimescaleDB) |
| Cache | Valkey (Redis-compatible) |
| Messaging | NATS JetStream |
| Auth | JWT RS256 (jose), Argon2id |
| GraphQL | Mercurius |
| Observability | OpenTelemetry, Pino, Jaeger |
| State | TanStack Router + TanStack Query + Zustand |

## Quick Start

### Prerequisites

- Node.js 22+
- pnpm 10+
- Docker & Docker Compose

### 1. Clone and install

```bash
git clone <repo-url> openflow
cd openflow
corepack enable pnpm
pnpm install
```

### 2. Start infrastructure

```bash
cp .env.example .env
docker compose up -d
```

This starts TimescaleDB, Valkey, NATS, Mailpit, and Jaeger.

### 3. Set up the database

```bash
# Push schema to database
cd libs/db && npx drizzle-kit push --force && cd ../..

# Seed with sample data
DATABASE_URL=postgresql://openflow:openflow@localhost:5433/openflow npx tsx libs/db/src/seed.ts
```

### 4. Start the applications

```bash
# Start all services (API, Web, Portal, Worker)
pnpm dev

# Or start individually:
# API server (port 3000)
DATABASE_URL=postgresql://openflow:openflow@localhost:5433/openflow \
VALKEY_URL=redis://localhost:6379 \
NATS_URL=nats://localhost:4222 \
npx tsx apps/api/src/main.ts

# Web app (port 4200)
cd apps/web && npx vite

# Employee portal (port 4201)
cd apps/portal && npx vite

# GraphQL gateway (port 3001)
DATABASE_URL=postgresql://openflow:openflow@localhost:5433/openflow \
npx tsx apps/graphql/src/main.ts
```

### 5. Login

Open http://localhost:4200 and login with:

| User | Email | Password | Role |
|------|-------|----------|------|
| Admin | admin@openflow.dev | admin123 | admin |
| Agent | agent@openflow.dev | admin123 | agent |
| Tech | tech@openflow.dev | admin123 | agent |

## URLs

| Service | URL |
|---------|-----|
| Agent Workspace | http://localhost:4200 |
| Employee Portal | http://localhost:4201 |
| API Swagger UI | http://localhost:3000/api/v1/docs |
| GraphiQL | http://localhost:3001/graphiql |
| Mailpit (email) | http://localhost:8025 |
| Jaeger (tracing) | http://localhost:16686 |

## Project Structure

```
apps/
  api/              Fastify REST API server
  web/              React agent workspace & admin console
  portal/           React employee self-service portal
  graphql/          Mercurius GraphQL gateway
  worker/           NATS background job consumer
  migrator/         Database migration runner

libs/
  shared/
    types/          Domain interfaces & enums
    constants/      Priorities, states, categories
    utils/          Zod validation, date helpers, slug generation
  db/               Drizzle schema, migrations, seed data
  auth/             JWT, password hashing, RBAC, middleware
  services/
    record/         Generic tenant-scoped CRUD service
    incident/       Incident state machine & SLA management
    cmdb/           Configuration item management
    knowledge/      Knowledge article management
    notification/   In-app & email notification service
    workflow/       Trigger/action workflow engine
    ai/             AI service stubs (LiteLLM, classification, search)
  messaging/        NATS JetStream client & typed events
  cache/            Valkey client & session management
  telemetry/        OpenTelemetry SDK & Pino logger
  api-client/       Typed HTTP client for frontend apps
  ui/               Radix-based design system components
```

## Development

```bash
# Run all tests
pnpm test

# Type check all packages
pnpm typecheck

# Lint all packages
pnpm lint

# Format code
pnpm format
```

## Seed Data

The seed script creates:

- **1 tenant**: Acme Corp
- **3 users**: admin, agent, tech (all with password `admin123`)
- **3 roles**: admin (full access), agent (work items + KB + CMDB read), employee
- **1 team**: IT Service Desk (all 3 users)
- **5 incidents**: ranging from critical email outage to low-priority software update
- **3 configuration items**: web server, database, ERP application (with relationships)
- **2 knowledge articles**: VPN guide, password reset procedure
- **4 SLA definitions**: critical (15m/4h), high (1h/8h), medium (4h/24h), low (8h/48h)

## API Endpoints

All endpoints are under `/api/v1/`. Authentication via `Authorization: Bearer <jwt>`.

| Group | Endpoints |
|-------|-----------|
| Auth | POST login, refresh, logout; GET me |
| Users | GET list, GET :id, PATCH :id |
| Teams | GET list, GET :id, POST, PATCH :id, DELETE :id |
| Incidents | GET list, GET :id, POST, PATCH :id, POST :id/transition, GET/POST :id/comments, GET :id/audit |
| CMDB | GET list, GET :id, POST, PATCH :id, DELETE :id, POST relationships |
| Knowledge | GET list, GET :id, POST, PATCH :id, DELETE :id, POST :id/helpful |
| Notifications | GET list, GET unread count, PATCH :id/read, POST read-all |
| Workflows | GET list, GET :id, POST, PATCH :id, DELETE :id, GET :id/executions |
| Reports | GET summary, by-priority, by-category, mttr-trend, sla-compliance |

## License

AGPL-3.0
