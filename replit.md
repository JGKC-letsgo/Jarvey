# Lex — AI Legal Platform

An enterprise-grade AI legal platform combining the best of Harvey AI and Legora — with AI contract analysis, legal research, due diligence data rooms, and matter management.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/lex run dev` — run the frontend (port 20388)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite, Tailwind CSS, shadcn/ui, Framer Motion, Recharts, wouter
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — OpenAPI spec (source of truth for all API contracts)
- `lib/db/src/schema/` — Drizzle DB schema (matters, documents, analyses, risk_flags, playbook_checks, research_queries, due_diligence_rooms, due_diligence_items, activity_log)
- `artifacts/api-server/src/routes/` — API route handlers (matters, documents, research, due_diligence, dashboard)
- `artifacts/lex/src/` — React frontend (pages, components, theme)
- `lib/api-client-react/src/generated/` — Auto-generated React Query hooks (do not edit)
- `lib/api-zod/src/generated/` — Auto-generated Zod schemas (do not edit)

## Architecture decisions

- Contract-first: OpenAPI spec defines all API shapes; Orval generates both frontend hooks and backend Zod validators
- AI analysis is simulated server-side with realistic legal playbook logic per document type (NDA, Service Agreement, LOI)
- Activity log table tracks all user actions for the dashboard feed
- Due diligence rooms auto-populate with 19 standard M&A checklist items on creation
- Risk flags are stored separately from analyses for efficient cross-matter querying

## Product

- **Dashboard** — Command center with stats, recent activity feed, and risk summary
- **Matters** — Organize legal work by client/case with document and risk counts
- **Document Analysis** — AI-powered contract review with risk flags, playbook checks, and recommendations
- **Legal Research** — Submit legal questions and receive cited AI answers with jurisdiction context
- **Due Diligence Rooms** — M&A data rooms with categorized checklists and progress tracking
- **Risk Flags** — Cross-matter view of all identified risks filterable by severity and type

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- After any OpenAPI spec change, run `pnpm --filter @workspace/api-spec run codegen` before working on frontend or backend
- The `generateAnalysis()` function in `documents.ts` contains document-type-specific playbook logic — extend this when adding new document types
- DD items are auto-seeded when a room is created via POST; direct DB inserts need manual item seeding

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
