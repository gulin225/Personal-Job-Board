-- Production was initially provisioned with `prisma db push`. Keep these
-- statements idempotent so the schema can be baselined without rebuilding it.
CREATE UNIQUE INDEX IF NOT EXISTS "Job_source_externalId_key" ON "Job"("source", "externalId");
CREATE INDEX IF NOT EXISTS "Job_active_idx" ON "Job"("active");
CREATE INDEX IF NOT EXISTS "Job_workArrangement_idx" ON "Job"("workArrangement");
CREATE INDEX IF NOT EXISTS "Job_active_postedAt_idx" ON "Job"("active", "postedAt");
CREATE INDEX IF NOT EXISTS "RefreshRun_startedAt_idx" ON "RefreshRun"("startedAt");
CREATE INDEX IF NOT EXISTS "RefreshRun_status_idx" ON "RefreshRun"("status");
CREATE INDEX IF NOT EXISTS "RefreshLog_refreshRunId_timestamp_idx" ON "RefreshLog"("refreshRunId", "timestamp");
CREATE INDEX IF NOT EXISTS "RefreshLog_provider_company_idx" ON "RefreshLog"("provider", "company");
