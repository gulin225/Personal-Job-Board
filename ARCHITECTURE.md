# Architecture

```mermaid
flowchart LR
  V["Vercel daily cron"] -->|"Bearer CRON_SECRET"| R["Refresh route"]
  U["Authenticated dashboard"] -->|"HTTP-only session"| R
  R --> P["Greenhouse / Lever / Ashby adapters"]
  P --> N["Normalize, classify, score, extract skills"]
  N --> D["Deduplicate and relevance filter"]
  D --> DB[("PostgreSQL via Prisma")]
  DB --> API["Protected jobs and workflow APIs"]
  API --> UI["Dashboard, saved, hidden, applications, sync logs"]
```

## Data model

`Job` keeps provider identity, normalized fields, separate `postedAt` and `discoveredAt` timestamps, relevance, active/seed state, and useful filter indexes. `(source, externalId)` is unique. `UserJobState` is one-to-one with a job and stores saved/hidden state, workflow status, notes, and dates. `RefreshRun` and `RefreshLog` record ingestion health. `CompanyWatchlist` can override the verified source-code defaults.

## Refresh behavior

Providers are fetched in bounded parallel batches. Each response is validated and normalized independently. Only a successfully fetched company feed can deactivate that company's missing postings. Current jobs are upserted and their personal workflow state is preserved. A provider error produces a `PARTIAL` run without discarding other providers' results; a coordinator/database failure produces `ERROR`.

Greenhouse does not expose a reliable original publication timestamp in the board response, so its `postedAt` remains null rather than using discovery time or the update time as fake publication data.

## Security boundary

Middleware protects all dashboard pages and APIs except `/login`, the session endpoint, and the cron route. Production requires `ADMIN_SECRET`. Login creates a secure, HTTP-only, same-site cookie derived from that secret. The cron route independently requires either the Vercel bearer secret for GET or an authenticated session for manual POST. Mutations validate identifiers, statuses, date values, and note length.
