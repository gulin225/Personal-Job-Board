CREATE TABLE "Job" (
    "id" TEXT NOT NULL, "externalId" TEXT, "requisitionId" TEXT,
    "company" TEXT NOT NULL, "companyLogo" TEXT, "title" TEXT NOT NULL,
    "location" TEXT NOT NULL, "category" TEXT NOT NULL DEFAULT 'Other Engineering',
    "subcategory" TEXT, "employmentType" TEXT NOT NULL DEFAULT 'Full Time',
    "workArrangement" TEXT NOT NULL DEFAULT 'On-site', "description" TEXT NOT NULL,
    "qualifications" TEXT, "preferredQualifications" TEXT, "skills" TEXT NOT NULL DEFAULT '[]',
    "degreeRequirements" TEXT, "graduationYear" TEXT, "expYears" TEXT,
    "citizenshipRequirement" TEXT, "securityClearance" TEXT,
    "salaryMin" DOUBLE PRECISION, "salaryMax" DOUBLE PRECISION, "salaryCurrency" TEXT DEFAULT 'USD',
    "source" TEXT NOT NULL, "sourceUrl" TEXT, "applyUrl" TEXT NOT NULL,
    "postedAt" TIMESTAMP(3), "discoveredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL, "expiresAt" TIMESTAMP(3),
    "relevanceScore" INTEGER NOT NULL DEFAULT 50, "active" BOOLEAN NOT NULL DEFAULT true,
    "isSeed" BOOLEAN NOT NULL DEFAULT false, CONSTRAINT "Job_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "UserJobState" (
    "id" TEXT NOT NULL, "jobId" TEXT NOT NULL, "isSaved" BOOLEAN NOT NULL DEFAULT false,
    "isHidden" BOOLEAN NOT NULL DEFAULT false, "status" TEXT NOT NULL DEFAULT 'New', "notes" TEXT,
    "appliedAt" TIMESTAMP(3), "interviewAt" TIMESTAMP(3), "followUpAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "UserJobState_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "CompanyWatchlist" (
    "id" TEXT NOT NULL, "companyName" TEXT NOT NULL, "companySlug" TEXT NOT NULL,
    "atsProvider" TEXT NOT NULL, "boardUrl" TEXT, "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "CompanyWatchlist_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "RefreshRun" (
    "id" TEXT NOT NULL, "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3), "status" TEXT NOT NULL DEFAULT 'RUNNING',
    "jobsFound" INTEGER NOT NULL DEFAULT 0, "jobsAdded" INTEGER NOT NULL DEFAULT 0,
    "jobsUpdated" INTEGER NOT NULL DEFAULT 0, "errors" TEXT, CONSTRAINT "RefreshRun_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "RefreshLog" (
    "id" TEXT NOT NULL, "refreshRunId" TEXT NOT NULL, "provider" TEXT NOT NULL,
    "company" TEXT NOT NULL, "status" TEXT NOT NULL, "jobsCount" INTEGER NOT NULL DEFAULT 0,
    "errorMessage" TEXT, "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "RefreshLog_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "Job_company_idx" ON "Job"("company");
CREATE INDEX "Job_active_idx" ON "Job"("active");
CREATE INDEX "Job_workArrangement_idx" ON "Job"("workArrangement");
CREATE INDEX "Job_category_idx" ON "Job"("category");
CREATE INDEX "Job_employmentType_idx" ON "Job"("employmentType");
CREATE INDEX "Job_postedAt_idx" ON "Job"("postedAt");
CREATE INDEX "Job_discoveredAt_idx" ON "Job"("discoveredAt");
CREATE INDEX "Job_relevanceScore_idx" ON "Job"("relevanceScore");
CREATE INDEX "Job_active_postedAt_idx" ON "Job"("active", "postedAt");
CREATE UNIQUE INDEX "Job_source_externalId_key" ON "Job"("source", "externalId");
CREATE UNIQUE INDEX "UserJobState_jobId_key" ON "UserJobState"("jobId");
CREATE INDEX "UserJobState_isSaved_idx" ON "UserJobState"("isSaved");
CREATE INDEX "UserJobState_isHidden_idx" ON "UserJobState"("isHidden");
CREATE INDEX "UserJobState_status_idx" ON "UserJobState"("status");
CREATE UNIQUE INDEX "CompanyWatchlist_companySlug_key" ON "CompanyWatchlist"("companySlug");
CREATE INDEX "RefreshRun_startedAt_idx" ON "RefreshRun"("startedAt");
CREATE INDEX "RefreshRun_status_idx" ON "RefreshRun"("status");
CREATE INDEX "RefreshLog_refreshRunId_timestamp_idx" ON "RefreshLog"("refreshRunId", "timestamp");
CREATE INDEX "RefreshLog_provider_company_idx" ON "RefreshLog"("provider", "company");
ALTER TABLE "UserJobState" ADD CONSTRAINT "UserJobState_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "Job"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "RefreshLog" ADD CONSTRAINT "RefreshLog_refreshRunId_fkey" FOREIGN KEY ("refreshRunId") REFERENCES "RefreshRun"("id") ON DELETE CASCADE ON UPDATE CASCADE;
