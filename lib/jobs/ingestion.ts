import { Prisma } from '@prisma/client';
import { prisma } from '../prisma';
import { GreenhouseProvider } from './providers/greenhouse';
import { LeverProvider } from './providers/lever';
import { AshbyProvider } from './providers/ashby';
import { WATCHLIST_COMPANIES } from './providers/eceFeeds';
import { generateJobFingerprint } from './deduplication';
import { NormalizedJob, ProviderResult } from './types';
import { getCompanyLogoUrl } from './logo';
import { isRelevantJob } from './validation';

type SyncStats = {
  lastSuccessful: string | null;
  lastAttempted: string | null;
  jobsFound: number;
  jobsAdded: number;
  runs: Array<Record<string, unknown>>;
};

const globalForSync = globalThis as unknown as { LAST_SYNC_STATS?: SyncStats };
export const LAST_SYNC_STATS: SyncStats = globalForSync.LAST_SYNC_STATS || {
  lastSuccessful: null,
  lastAttempted: null,
  jobsFound: 0,
  jobsAdded: 0,
  runs: [],
};
globalForSync.LAST_SYNC_STATS = LAST_SYNC_STATS;

const providers = {
  greenhouse: new GreenhouseProvider(),
  lever: new LeverProvider(),
  ashby: new AshbyProvider(),
};

function jobData(job: NormalizedJob): Prisma.JobUncheckedCreateInput {
  return {
    externalId: job.externalId,
    requisitionId: job.requisitionId,
    company: job.company,
    companyLogo: getCompanyLogoUrl(job.company),
    title: job.title,
    location: job.location,
    category: job.category,
    subcategory: job.subcategory,
    employmentType: job.employmentType,
    workArrangement: job.workArrangement,
    description: job.description,
    qualifications: job.qualifications,
    preferredQualifications: job.preferredQualifications,
    skills: JSON.stringify(job.skills || []),
    degreeRequirements: job.degreeRequirements,
    graduationYear: job.graduationYear,
    expYears: job.expYears,
    citizenshipRequirement: job.citizenshipRequirement,
    securityClearance: job.securityClearance,
    salaryMin: job.salaryMin,
    salaryMax: job.salaryMax,
    salaryCurrency: job.salaryCurrency,
    source: job.source,
    sourceUrl: job.sourceUrl,
    applyUrl: job.applyUrl,
    postedAt: job.postedAt,
    expiresAt: job.expiresAt,
    relevanceScore: job.relevanceScore ?? 50,
    active: true,
    isSeed: false,
  };
}

async function fetchInBatches(companies: typeof WATCHLIST_COMPANIES): Promise<ProviderResult[]> {
  const results: ProviderResult[] = [];
  for (let index = 0; index < companies.length; index += 4) {
    const batch = companies.slice(index, index + 4);
    const settled = await Promise.all(batch.map(async (company) => {
      const provider = providers[company.atsProvider as keyof typeof providers];
      if (!provider) {
        return { provider: company.atsProvider, company: company.companyName, status: 'ERROR' as const, jobs: [], errorMessage: 'Unsupported provider' };
      }
      return provider.fetchJobs(company.companySlug, company.companyName);
    }));
    results.push(...settled);
  }
  return results;
}

async function processInBatches<T>(items: T[], batchSize: number, worker: (item: T) => Promise<void>) {
  for (let index = 0; index < items.length; index += batchSize) {
    await Promise.all(items.slice(index, index + batchSize).map(worker));
  }
}

export async function runJobRefresh(options?: { manual?: boolean }) {
  void options?.manual;
  LAST_SYNC_STATS.lastAttempted = new Date().toISOString();
  let refreshRun: { id: string };

  try {
    refreshRun = await prisma.refreshRun.create({ data: { status: 'RUNNING' }, select: { id: true } });
  } catch (error) {
    console.error('Unable to start refresh run:', error);
    return { success: false, jobsFound: 0, jobsAdded: 0, jobsUpdated: 0, errors: ['Database is unavailable'] };
  }

  let totalJobsFound = 0;
  let totalJobsAdded = 0;
  let totalJobsUpdated = 0;
  let successfulProviders = 0;
  const errors: string[] = [];

  try {
    // Legacy database rows contain guessed ATS tokens from early versions.
    // Use the endpoint-verified list until custom boards have validation UI.
    const activeCompanies = WATCHLIST_COMPANIES;
    const activeCompanySources = activeCompanies.map((company) => ({
      company: company.companyName,
      source: company.atsProvider,
    }));
    await prisma.job.updateMany({
      where: { active: true, NOT: { OR: activeCompanySources } },
      data: { active: false },
    });
    const existingJobs = await prisma.job.findMany({
      select: { id: true, source: true, externalId: true, requisitionId: true, company: true, title: true, location: true, applyUrl: true },
    });
    const existingByFingerprint = new Map(existingJobs.map((job) => [generateJobFingerprint(job), job]));
    const existingSourceIds = new Set(existingJobs.map((job) => `${job.source}:${job.externalId || ''}`));
    const seenInRun = new Set<string>();
    const results = await fetchInBatches(activeCompanies);

    for (const result of results) {
      await prisma.refreshLog.create({
        data: {
          refreshRunId: refreshRun.id,
          provider: result.provider.toLowerCase(),
          company: result.company,
          status: result.status,
          jobsCount: result.jobs.length,
          errorMessage: result.errorMessage,
        },
      });

      if (result.status === 'ERROR') {
        errors.push(`${result.company} (${result.provider}): ${result.errorMessage || 'Unknown provider error'}`);
        continue;
      }

      successfulProviders += 1;

      const relevantJobs = result.jobs.filter((job) => isRelevantJob(job.title, job.category, job.relevanceScore ?? 50));
      totalJobsFound += relevantJobs.length;
      const source = relevantJobs[0]?.source || result.provider.toLowerCase();
      await prisma.job.updateMany({ where: { company: result.company, source }, data: { active: false } });

      const jobsToUpsert: NormalizedJob[] = [];
      for (const job of relevantJobs) {
        if (!job.externalId) continue;
        const fingerprint = generateJobFingerprint(job);
        if (seenInRun.has(fingerprint)) continue;
        seenInRun.add(fingerprint);

        const existing = existingByFingerprint.get(fingerprint);
        if (existing && (existing.source !== job.source || existing.externalId !== job.externalId)) {
          continue;
        }

        jobsToUpsert.push(job);
      }

      await processInBatches(jobsToUpsert, 10, async (job) => {
        const sourceId = `${job.source}:${job.externalId!}`;
        const wasExisting = existingSourceIds.has(sourceId);
        const savedJob = await prisma.job.upsert({
          where: { source_externalId: { source: job.source, externalId: job.externalId! } },
          update: jobData(job),
          create: jobData(job),
          select: { id: true },
        });
        await prisma.userJobState.upsert({
          where: { jobId: savedJob.id },
          update: {},
          create: { jobId: savedJob.id },
        });
        if (wasExisting) totalJobsUpdated += 1;
        else {
          totalJobsAdded += 1;
          existingSourceIds.add(sourceId);
        }
      });
    }

    const status = successfulProviders === 0 ? 'ERROR' : errors.length ? 'PARTIAL' : 'SUCCESS';
    const completedAt = new Date();
    await prisma.refreshRun.update({
      where: { id: refreshRun.id },
      data: { completedAt, status, jobsFound: totalJobsFound, jobsAdded: totalJobsAdded, jobsUpdated: totalJobsUpdated, errors: errors.length ? JSON.stringify(errors) : null },
    });

    if (successfulProviders > 0) LAST_SYNC_STATS.lastSuccessful = completedAt.toISOString();
    LAST_SYNC_STATS.jobsFound = totalJobsFound;
    LAST_SYNC_STATS.jobsAdded = totalJobsAdded;
    LAST_SYNC_STATS.runs.unshift({ id: refreshRun.id, status, jobsFound: totalJobsFound, jobsAdded: totalJobsAdded, jobsUpdated: totalJobsUpdated });
    LAST_SYNC_STATS.runs = LAST_SYNC_STATS.runs.slice(0, 10);

    return { runId: refreshRun.id, success: successfulProviders > 0, jobsFound: totalJobsFound, jobsAdded: totalJobsAdded, jobsUpdated: totalJobsUpdated, errors };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown refresh failure';
    errors.push(message);
    await prisma.refreshRun.update({
      where: { id: refreshRun.id },
      data: { completedAt: new Date(), status: 'ERROR', jobsFound: totalJobsFound, jobsAdded: totalJobsAdded, jobsUpdated: totalJobsUpdated, errors: JSON.stringify(errors) },
    }).catch(() => undefined);
    return { runId: refreshRun.id, success: false, jobsFound: totalJobsFound, jobsAdded: totalJobsAdded, jobsUpdated: totalJobsUpdated, errors };
  }
}
