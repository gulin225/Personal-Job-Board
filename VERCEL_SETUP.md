# Comprehensive Vercel Deployment & Setup Guide

This guide walks you step-by-step through deploying your **Personal Engineering Job Board** to your own Vercel account.

---

## Step 1 — GitHub Repository Setup

1. **Initialize Git & Commit**:
   Open terminal inside the project directory:
   ```bash
   git init
   git add .
   git commit -m "Initial commit - Personal Engineering Job Board"
   ```

2. **Verify `.gitignore`**:
   Ensure `.env`, `node_modules/`, and `.next/` are listed in `.gitignore` so no secret credentials or build artifacts are pushed.

3. **Push to GitHub**:
   - Create a new repository on [GitHub](https://github.com/new) named `personal-job-board`.
   - Link and push your local commits:
     ```bash
     git remote add origin https://github.com/YOUR_USERNAME/personal-job-board.git
     git branch -M main
     git push -u origin main
     ```

---

## Step 2 — Vercel Account & Import

1. Navigate to [Vercel](https://vercel.com) and log in or create a free account.
2. Click **Add New...** -> **Project**.
3. Under **Import Git Repository**, select your GitHub account and choose `personal-job-board`.
4. Click **Import**.

---

## Step 3 — Project Configuration

Vercel automatically detects Next.js:
- **Framework Preset**: Next.js
- **Root Directory**: `./`
- **Build Command**: `prisma generate && next build` (defined in `package.json`)
- **Output Directory**: `.next`

---

## Step 4 — Database Setup (Free Neon PostgreSQL)

Because Vercel serverless functions run across ephemeral environments, use a cloud serverless Postgres database such as **Neon** (100% free tier):

1. Go to [Neon.tech](https://neon.tech) and create a free project named `job-board-db`.
2. In the Neon dashboard, copy your **Pooled Connection String** (format starts with `postgres://...` or `postgresql://...`).
3. Append `?sslmode=require` to the connection string if not already present.

---

## Step 5 — Environment Variables Table

In Vercel Project Settings, expand **Environment Variables** and add the following:

| Environment Variable | Description | Required | Where to Obtain | Example Format |
|---|---|---|---|---|
| `DATABASE_URL` | Postgres database connection URL | **Yes** | Neon Dashboard -> Connection Details | `postgres://user:pass@ep-xyz.us-east-1.aws.neon.tech/neondb?sslmode=require` |
| `ADMIN_SECRET` | Secret key protecting admin & write routes | **Yes** | Generate a random 32-char string | `secret-passcode-key-9988` |
| `CRON_SECRET` | Authorization secret for Vercel Cron refreshes | **Yes** | Generate a random string | `cron-secret-key-12345` |
| `ENABLE_SEED_DATA` | Enable seed fallback if database is empty | No | Default `true` | `true` |

---

## Step 6 — Cron Jobs & Automated Refresh Configuration

1. **How Cron Refreshes Work**:
   The file `vercel.json` contains:
   ```json
   {
     "crons": [
       {
         "path": "/api/cron/refresh",
         "schedule": "0 */6 * * *"
       }
     ]
   }
   ```
   This triggers Vercel Cron every **6 hours** automatically.

2. **Cron Security**:
   Vercel sends an `Authorization: Bearer <CRON_SECRET>` header with every cron invocation. The endpoint `/api/cron/refresh` verifies this header before fetching jobs.

3. **Changing Frequency**:
   To change refresh frequency (e.g. every 3 hours), update `schedule` in `vercel.json` to `"0 */3 * * *"` and push to GitHub.

4. **Manual Trigger for Testing**:
   You can manually trigger job ingestion anytime by visiting `/admin/sync` in your deployed app or hitting `POST /api/cron/refresh?key=YOUR_CRON_SECRET`.

---

## Step 7 — Deployment & Schema Migration

1. Click **Deploy** in Vercel.
2. Once deployed, run initial Prisma schema push on Neon Postgres:
   In your local terminal (with `DATABASE_URL` set to your Neon Postgres URL in `.env`):
   ```bash
   npx prisma db push
   npm run db:seed
   ```

---

## Step 8 — Optional Custom Domain

1. Go to **Vercel Dashboard -> Project Settings -> Domains**.
2. Add your custom domain (e.g., `jobs.yourdomain.com`).
3. Follow instructions to set CNAME or A records at your DNS provider.

---

## Step 9 — Ongoing Updates Workflow

Whenever you make improvements or add new job providers:
```bash
git add .
git commit -m "Add new company adapter"
git push origin main
```
Vercel automatically detects the push, runs tests/build, and redeploys in seconds.

---

## Step 10 — Troubleshooting Common Issues

| Problem | Cause | Solution |
|---|---|---|
| `PrismaClientInitializationError` | Invalid `DATABASE_URL` or SSL issue | Ensure `sslmode=require` is at the end of your connection URL in Vercel. |
| Cron return `401 Unauthorized` | Missing `CRON_SECRET` | Verify `CRON_SECRET` matches in Vercel Environment Variables. |
| Build timeout or memory error | Uncached dependencies | Vercel automatically caches `node_modules` and `.next/cache`. |
| Provider returning 0 jobs | Company changed ATS slug | Update `companySlug` in `/lib/jobs/providers/eceFeeds.ts` or `/app/settings`. |
