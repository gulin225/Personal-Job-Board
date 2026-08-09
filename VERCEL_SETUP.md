# Vercel deployment

## Required configuration

Create a Vercel project from this repository and provision serverless PostgreSQL (for example Neon or Supabase). Add these variables to Production and Preview as appropriate:

| Variable | Required | Purpose |
|---|---:|---|
| `DATABASE_URL` | Yes | PostgreSQL connection string suitable for serverless use |
| `ADMIN_SECRET` | Yes | Private dashboard passphrase; use a long random value |
| `CRON_SECRET` | Yes | Random bearer secret used by Vercel Cron |

No environment variable is exposed with a `NEXT_PUBLIC_` prefix.

## Database migration

Run migrations against the production database before first use and whenever a migration is added:

```bash
npm ci
npm run db:migrate
```

If an existing database was previously created with `prisma db push`, first verify it matches `prisma/schema.prisma`, then baseline it with `npx prisma migrate resolve --applied 20260809150000_initial`. Do not mark the migration applied against a schema you have not verified.

Do not run `db:seed` in production unless you intentionally want clearly labeled demo data. The live API excludes seed records.

## Build and cron

Vercel detects Next.js and runs `npm run build` with the supported webpack builder. The repository's `vercel.json` invokes `/api/cron/refresh` once daily at midnight UTC. Vercel Hobby permits daily cron execution but not more frequent schedules; Pro can run more frequently. Vercel automatically supplies `Authorization: Bearer <CRON_SECRET>` when that variable is configured.

Manual refresh is available after dashboard sign-in. Query-string secrets are not supported.

## Deployment checklist

1. Import the Git repository into Vercel.
2. Add `DATABASE_URL`, `ADMIN_SECRET`, and `CRON_SECRET`.
3. Run `npm run db:migrate` with the production `DATABASE_URL`.
4. Deploy and sign in at `/login`.
5. Trigger one manual refresh and inspect `/admin/sync`.
6. Confirm the daily cron appears in Vercel's Cron settings and review function logs after its first run.

Vercel functions use an ephemeral filesystem; this application persists jobs and logs only in PostgreSQL. A failed database connection returns an error rather than falling back to process memory.

On Windows ARM64, use an x64 Node.js installation for local database-backed development because Prisma's Windows query engine may not load in an ARM64 Node process. Vercel's Linux x64 runtime is unaffected.
