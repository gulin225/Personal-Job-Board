# Job Sources & Provider Adapter Documentation

This document explains all job sources integrated into the Personal Engineering Job Board, API endpoint patterns, rate limits, and instructions for adding new company sources.

---

## Implemented Job Providers

### 1. Greenhouse Provider (`/lib/jobs/providers/greenhouse.ts`)
- **Method**: Public REST JSON API
- **Endpoint Pattern**: `https://boards-api.greenhouse.io/v1/boards/{companySlug}/jobs?content=true`
- **Monitored Companies**: NVIDIA, AMD, Intel, Qualcomm, SpaceX, Analog Devices, NXP, Broadcom, Marvell, Synopsys, Cadence
- **Authentication**: None required (Public Board API)
- **Rate Limit Considerations**: Respectful revalidation (cached for 1 hour locally; refreshed on 6-hour cron)
- **Retrieved Fields**: Requisition ID, title, HTML description, location name, direct job board URL, updated timestamp
- **Known Limitations**: Some companies use customized Greenhouse domains or gated boards.

### 2. Lever Provider (`/lib/jobs/providers/lever.ts`)
- **Method**: Public JSON Postings API
- **Endpoint Pattern**: `https://api.lever.co/v0/postings/{companySlug}?mode=json`
- **Monitored Companies**: Tesla, Palantir, Atlassian
- **Authentication**: None required
- **Rate Limit Considerations**: Public endpoint, response cached per company
- **Retrieved Fields**: Posting ID, text title, plain text description, location category, commitment type, hosted apply URL, creation timestamp

### 3. Ashby Provider (`/lib/jobs/providers/ashby.ts`)
- **Method**: Public Board API
- **Endpoint Pattern**: `https://api.ashbyhq.com/posting-api/job-board/{companySlug}`
- **Monitored Companies**: Linear, OpenAI, Notion, Ramp
- **Authentication**: None required
- **Retrieved Fields**: Posting ID, title, description HTML, location name, remote flag, application URL, published timestamp

### 4. Curated ECE Feed Adapter (`/lib/jobs/providers/eceFeeds.ts`)
- **Method**: Structured Seed & Fallback Ingestion
- **Description**: Curated list of major defense, semiconductor, and hardware conglomerates (Apple, Microsoft, Google, TI, Lockheed Martin, Northrop Grumman, RTX) mapped to their public career portals.

---

## How to Add a New Company or Provider

1. **Adding a Greenhouse, Lever, or Ashby Company**:
   Open `lib/jobs/providers/eceFeeds.ts` and add the company entry to `WATCHLIST_COMPANIES`:
   ```typescript
   { companyName: 'Cloudflare', companySlug: 'cloudflare', atsProvider: 'greenhouse' }
   ```

2. **Creating a Custom ATS Provider**:
   - Create a file `lib/jobs/providers/myProvider.ts` implementing `BaseJobProvider`:
     ```typescript
     import { BaseJobProvider } from './base';
     import { ProviderResult } from '../types';

     export class MyCustomProvider implements BaseJobProvider {
       name = 'MyCustom';
       async fetchJobs(companySlug: string, companyName: string): Promise<ProviderResult> {
         // 1. Fetch JSON or RSS feed
         // 2. Normalize into NormalizedJob[]
         // 3. Return ProviderResult
       }
     }
     ```
   - Register the provider inside `lib/jobs/ingestion.ts`.
