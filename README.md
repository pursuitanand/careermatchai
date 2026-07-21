<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/logo-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="assets/logo-light.svg">
    <img alt="CareerMatchAI" src="assets/logo-light.svg" width="380">
  </picture>
</p>

<p align="center">
AI career coach: upload a resume and a job description, then get resume
analysis, job-match scoring, tailored cover letters, interview prep (with a
live chat practice mode), STAR answers, skill-gap analysis, and ATS
optimization checks.
</p>

## Prerequisites

- Node.js 22+ and npm 10+ (`node --version`, `npm --version`)
- No database, Redis, or OpenAI key needed to run locally — see [The `MOCK_AI` flag](#the-mock_ai-flag) below.

## Stack

- **Frontend**: Next.js 15 (App Router), TypeScript, Tailwind CSS, shadcn/ui-style components, React Hook Form + Zod, TanStack Query, Zustand, Recharts.
- **Backend**: Node.js 22, Fastify, TypeScript, LangChain.js + OpenAI SDK, BullMQ.
- **Data (local dev)**: JSON files under `/data` — no database required. `data/*.json` is gitignored (it's the app's live, mutable "database" — real data you test with locally never risks being committed); `data/seed/*.json` (fictional demo data only) is committed and copied into place automatically.
- **Data (production, not wired locally)**: PostgreSQL + pgvector via Prisma (`apps/api/prisma/schema.prisma`).

## Getting started

```bash
npm install

cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env

npm run dev
```

- API: http://localhost:4000/api/health
- API docs (Swagger UI): http://localhost:4000/api/docs
- Web: http://localhost:3000

`npm run dev` automatically copies `data/seed/*.json` into `data/*.json` on
first run (via a `predev` hook) — it never overwrites files that already
exist, so your local test data is always safe. Run `npm run seed` to do the
same thing manually.

A demo account is seeded in `data/users.json`:
- email: `demo@careermatchai.dev`
- password: `password123`

## The `MOCK_AI` flag

`apps/api/.env` has `MOCK_AI=true` by default. Every AI feature (resume
analysis, job match, cover letters, interview questions/feedback, STAR
answers, skill gap, ATS checks) is fully wired end-to-end — routes, services,
real LangChain prompt templates and structured output parsers — but while
`MOCK_AI=true` the service layer short-circuits to realistic fixture data
instead of calling OpenAI. This means the whole app runs and is clickable
with zero external dependencies.

To use real AI output:

1. Set `OPENAI_API_KEY` in `apps/api/.env`.
2. Set `MOCK_AI=false`.
3. Optionally change `OPENAI_MODEL` (defaults to `gpt-4o-mini`).

Document parsing (PDF/DOCX text extraction on resume upload) is real either
way — it doesn't depend on `MOCK_AI`.

## Optional local services

- **Redis** (`REDIS_URL`): if unset, background jobs (in `apps/api/src/lib/queue.ts`) run inline instead of being queued through BullMQ. Redis is not required for local dev.
- **PostgreSQL** (`DATABASE_URL`): not used locally. `apps/api/prisma/schema.prisma` documents the intended production schema (for Azure Database for PostgreSQL); `npx prisma generate`/`validate` work against it without a live connection. Swapping from the JSON-file repositories (`apps/api/src/repositories`) to a Prisma-backed implementation is the intended upgrade path — same `Repository<T>` interface.
- **pgvector**: `apps/api/src/lib/langchain/vectorStore.ts` is a JSON-file cosine-similarity store standing in for pgvector locally.

## Auth

Email/password auth is real (bcrypt + JWT) against `data/users.json`.
Google/GitHub OAuth buttons in the UI hit stub endpoints (`501 Not
Implemented`) — wiring real OAuth requires Better Auth/Auth.js plus real
provider credentials.

## Documentation

- [docs/architecture.md](docs/architecture.md) — request/data flow diagram, key design decisions, module map.
- http://localhost:4000/api/docs — Swagger UI, generated from the same zod schemas each route validates against.

## Monorepo layout

```
apps/
  api/    Fastify backend
  web/    Next.js frontend
packages/
  shared/ Shared TypeScript types + Zod schemas
data/
  seed/   Fictional demo data (committed)
  *.json  Live "database" (gitignored) — copied from data/seed/ on first run
  uploads/ Uploaded resume files (gitignored)
```

## Scripts

- `npm run dev` — run API + web together (auto-seeds `data/*.json` first)
- `npm run seed` — (re-)copy `data/seed/*.json` into `data/*.json`, skipping any that already exist
- `npm run build` — build all workspaces
- `npm run lint` / `npm run typecheck` — per-workspace checks
