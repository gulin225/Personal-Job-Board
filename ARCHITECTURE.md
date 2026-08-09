# Architecture Documentation

System design and architectural overview of the **Personal Engineering Job Board**.

## Architecture Overview Diagram

```mermaid
graph TD
    subgraph Scheduling & Automation
        A[Vercel Cron: 0 */6 * * *] -->|GET /api/cron/refresh| B[Ingestion Coordinator Engine]
        C[Admin Sync UI] -->|POST /api/cron/refresh| B
    end

    subgraph Job Ingestion Engine
        B --> D1[Greenhouse Adapter]
        B --> D2[Lever Adapter]
        B --> D3[Ashby Adapter]
        B --> D4[Curated ECE Feeds]
        
        D1 & D2 & D3 & D4 --> E[Normalizer & Skill Keyword Extractor]
        E --> F[Fingerprint Deduplication Engine]
        F --> G[ECE Relevance Scoring Engine]
    end

    subgraph Data Store
        G --> H[(Prisma ORM - SQLite/PostgreSQL)]
    end

    subgraph Next.js 14 App Router UI
        H --> I[Dashboard & Analytics Stats]
        H --> J[Search, Filter & Sort APIs]
        H --> K[Card & Table Views]
        H --> L[Application Tracker]
        H --> M[Saved & Hidden Manager]
    end
```

## System Subsystems

### 1. Ingestion Provider Engine (`/lib/jobs/providers/`)
Built with an extensible adapter pattern (`BaseJobProvider`). Adapters query public Greenhouse, Lever, and Ashby endpoints, normalize JSON responses into a unified `NormalizedJob` schema, and strip unsafe raw HTML tags.

### 2. ECE Relevance Scoring Engine (`/lib/jobs/relevance.ts`)
Calculates a 0–100 match score for every job:
- **Positives (+10 to +25)**: Electrical Engineering, Computer Engineering, FPGA, Verilog, RTL, C/C++, Embedded, Firmware, ASIC, Hardware, PCB, Robotics, Controls, Semiconductor.
- **Boosts (+15 to +25)**: Internship, Co-op, New Grad, Entry Level, 0-2 yrs exp.
- **Penalties (-25 to -45)**: Senior, Staff, Principal, Director, Manager, 5+ yrs exp, Sales/Marketing.

### 3. Fingerprint Deduplication Engine (`/lib/jobs/deduplication.ts`)
Generates unique job fingerprints based on `company:requisitionId` or `company:title:location` hash to ensure the exact same opening is never duplicated across multiple feeds.

### 4. Database Layer (`/prisma/schema.prisma`)
Prisma ORM manages models for `Job`, `UserJobState`, `CompanyWatchlist`, `RefreshRun`, and `RefreshLog`.
- **Local Dev**: SQLite (`prisma/dev.db`)
- **Vercel Production**: Neon / Supabase PostgreSQL.

### 5. Cron Refresh System (`/app/api/cron/refresh/route.ts`)
Automated via `vercel.json` crons running every 6 hours. Endpoint authentication requires `CRON_SECRET` authorization bearer header.
