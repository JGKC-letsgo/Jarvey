# Jarvey — AI Legal Platform

> Your firm's legal work, elevated.

Jarvey is an enterprise-grade AI legal platform that brings AI-powered contract analysis, legal research, due diligence data rooms, and matter management into a single, modern workspace.

**Live app:** https://jarvey-legal.replit.app

---

## Features

- **Dashboard** — Command center with key stats, a recent activity feed, and a cross-matter risk summary.
- **Matters** — Organize legal work by client or case, with document and risk counts at a glance.
- **Document Analysis** — AI-powered contract review surfacing risk flags, playbook checks, and recommendations per document type (NDA, Service Agreement, LOI).
- **Legal Research** — Submit legal questions and receive cited AI answers with jurisdiction context.
- **Due Diligence Rooms** — M&A data rooms with categorized checklists and live progress tracking.
- **Risk Flags** — A consolidated, cross-matter view of every identified risk, filterable by severity and type.

---

## Tech Stack

| Layer        | Technology |
| ------------ | ---------- |
| Monorepo     | pnpm workspaces, Node.js 24, TypeScript 5.9 |
| Frontend     | React + Vite, Tailwind CSS, shadcn/ui, Framer Motion, Recharts, wouter |
| API          | Express 5 |
| Database     | PostgreSQL + Drizzle ORM |
| Validation   | Zod (`zod/v4`), `drizzle-zod` |
| API codegen  | Orval (from an OpenAPI spec) |
| Build        | esbuild |

---

## Project Structure

```
.
├── artifacts/
│   ├── lex/            # React + Vite frontend (the Jarvey web app)
│   ├── api-server/     # Express 5 API server
│   └── jarvey-video/   # Animated product walkthrough video
├── lib/
│   ├── api-spec/       # OpenAPI spec — source of truth for all API contracts
│   ├── db/             # Drizzle schema and database client
│   ├── api-client-react/  # Auto-generated React Query hooks
│   └── api-zod/        # Auto-generated Zod schemas
└── scripts/            # Shared utility scripts
```

---

## Getting Started

### Prerequisites

- Node.js 24
- pnpm
- A PostgreSQL database (set `DATABASE_URL`)

### Install

```bash
pnpm install
```

### Develop

```bash
# API server (port 8080)
pnpm --filter @workspace/api-server run dev

# Frontend
pnpm --filter @workspace/lex run dev
```

### Common Tasks

```bash
pnpm run typecheck                              # Full typecheck across all packages
pnpm run build                                  # Typecheck + build all packages
pnpm --filter @workspace/api-spec run codegen   # Regenerate API hooks + Zod schemas from the OpenAPI spec
pnpm --filter @workspace/db run push            # Push DB schema changes (dev only)
```

---

## Architecture

- **Contract-first** — The OpenAPI spec defines all API shapes; Orval generates both the frontend hooks and the backend Zod validators from it.
- **Activity log** — Every user action is recorded for the dashboard feed.
- **Due diligence rooms** auto-populate with a standard M&A checklist on creation.
- **Risk flags** are stored separately from analyses for efficient cross-matter querying.

---

## License

Proprietary. All rights reserved.
