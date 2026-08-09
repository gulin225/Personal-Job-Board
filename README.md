# Personal Engineering Job Board

A private Next.js dashboard for discovering and tracking early-career electrical, computer, software, embedded, firmware, hardware, FPGA, robotics, controls, systems, validation, RF, cybersecurity, and data/ML roles.

## Stack

- Next.js 16 App Router, React 19, TypeScript, Tailwind CSS
- Prisma with PostgreSQL
- Public Greenhouse, Lever, and Ashby job-board APIs
- Vitest for deterministic business-logic tests
- Vercel Cron for daily refreshes

The production build uses Next.js's webpack builder for compatibility with synced Windows workspaces; this is supported on Vercel.

## Local setup

Requirements: Node.js 20+ and a PostgreSQL database.

Windows ARM64 users should run an x64 Node.js build for Prisma compatibility.

```bash
npm ci
copy .env.example .env
npm run db:migrate
npm run dev
```

Open `http://localhost:3000` and sign in with `ADMIN_SECRET`. Authentication is bypassed only in development when `ADMIN_SECRET` is absent; production fails closed.

Optional demo records are explicitly marked with `isSeed=true` and are never returned by the live jobs API:

```bash
npm run db:seed
```

## Validation

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

## How ingestion works

`GET /api/cron/refresh` accepts Vercel's `Authorization: Bearer <CRON_SECRET>` header. An authenticated user can run the same refresh with `POST`. Verified ATS adapters normalize postings, extract deterministic skills, classify and score them, discard clearly irrelevant roles, deduplicate them, upsert current jobs, deactivate postings missing from a successful company feed, and store per-provider logs.

Provider failures are isolated and recorded as a partial refresh. Job descriptions are stored and rendered as text, not injected HTML.

See [VERCEL_SETUP.md](./VERCEL_SETUP.md), [JOB_SOURCES.md](./JOB_SOURCES.md), and [ARCHITECTURE.md](./ARCHITECTURE.md).
