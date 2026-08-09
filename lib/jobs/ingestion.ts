import { prisma } from '../prisma';
import { GreenhouseProvider } from './providers/greenhouse';
import { LeverProvider } from './providers/lever';
import { AshbyProvider } from './providers/ashby';
import { WATCHLIST_COMPANIES } from './providers/eceFeeds';
import { deduplicateJobs, generateJobFingerprint } from './deduplication';
import { NormalizedJob } from './types';
import { getCompanyLogoUrl } from './logo';

const globalForSync = globalThis as unknown as {
  LIVE_JOBS_CACHE: NormalizedJob[];
  LAST_SYNC_STATS: {
    lastSuccessful: string | null;
    lastAttempted: string | null;
    jobsFound: number;
    jobsAdded: number;
    runs: any[];
  };
};

export const LIVE_JOBS_CACHE = globalForSync.LIVE_JOBS_CACHE || [];
if (!globalForSync.LIVE_JOBS_CACHE) globalForSync.LIVE_JOBS_CACHE = LIVE_JOBS_CACHE;

export const LAST_SYNC_STATS = globalForSync.LAST_SYNC_STATS || {
  lastSuccessful: null,
  lastAttempted: null,
  jobsFound: 0,
  jobsAdded: 0,
  runs: [],
};
if (!globalForSync.LAST_SYNC_STATS) globalForSync.LAST_SYNC_STATS = LAST_SYNC_STATS;

export async function runJobRefresh(options?: { manual?: boolean }) {
  let refreshRunId = `run-${Date.now()}`;
  LAST_SYNC_STATS.lastAttempted = new Date().toISOString();

  try {
    const createdRun = await prisma.refreshRun.create({
      data: { startedAt: new Date(), status: 'RUNNING' },
    }).catch(() => null);
    if (createdRun) refreshRunId = createdRun.id;
  } catch (e) {
    // Ignore DB init errors locally
  }

  let totalJobsFound = 0;
  let totalJobsAdded = 0;
  let totalJobsUpdated = 0;
  const errors: string[] = [];

  try {
    const providers = {
      greenhouse: new GreenhouseProvider(),
      lever: new LeverProvider(),
      ashby: new AshbyProvider(),
    };

    let watchlist = await prisma.companyWatchlist.findMany({ where: { active: true } }).catch(() => []);
    const activeCompanies = watchlist.length > 0 ? watchlist : WATCHLIST_COMPANIES;

    const existingJobs = await prisma.job.findMany({
      select: { id: true, company: true, title: true, location: true, requisitionId: true, externalId: true },
    }).catch(() => []);

    const existingFingerprints = new Set<string>();
    for (const j of existingJobs) {
      existingFingerprints.add(generateJobFingerprint(j));
    }
    for (const j of LIVE_JOBS_CACHE) {
      existingFingerprints.add(generateJobFingerprint(j));
    }

    const fetchedJobs: NormalizedJob[] = [];

    for (const company of activeCompanies) {
      const provider = providers[company.atsProvider as keyof typeof providers];
      if (!provider) continue;

      try {
        const result = await provider.fetchJobs(company.companySlug, company.companyName);

        await prisma.refreshLog.create({
          data: {
            refreshRunId,
            provider: company.atsProvider,
            company: company.companyName,
            status: result.status,
            jobsCount: result.jobs.length,
            errorMessage: result.errorMessage,
          },
        }).catch(() => null);

        if (result.status === 'SUCCESS') {
          totalJobsFound += result.jobs.length;
          fetchedJobs.push(...result.jobs);
        } else if (result.errorMessage) {
          errors.push(`${company.companyName} (${company.atsProvider}): ${result.errorMessage}`);
        }
      } catch (err: any) {
        errors.push(`${company.companyName}: ${err.message}`);
      }
    }

    // Deduplicate
    const newJobsToInsert = deduplicateJobs(fetchedJobs, existingFingerprints);

    for (const job of newJobsToInsert) {
      job.companyLogo = getCompanyLogoUrl(job.company);

      const createdJob = await prisma.job.create({
        data: {
          externalId: job.externalId,
          requisitionId: job.requisitionId,
          company: job.company,
          companyLogo: job.companyLogo,
          title: job.title,
          location: job.location,
          category: job.category,
          employmentType: job.employmentType,
          workArrangement: job.workArrangement,
          description: job.description,
          qualifications: job.qualifications,
          preferredQualifications: job.preferredQualifications,
          skills: JSON.stringify(job.skills || []),
          graduationYear: job.graduationYear,
          expYears: job.expYears,
          salaryMin: job.salaryMin,
          salaryMax: job.salaryMax,
          salaryCurrency: job.salaryCurrency,
          source: job.source,
          sourceUrl: job.sourceUrl,
          applyUrl: job.applyUrl,
          postedAt: job.postedAt || new Date(),
          relevanceScore: job.relevanceScore || 50,
          isSeed: false,
        },
      }).catch(() => null);

      if (createdJob) {
        await prisma.userJobState.create({
          data: { jobId: createdJob.id, status: 'New', isSaved: false, isHidden: false },
        }).catch(() => null);
      } else {
        // Store in memory cache fallback
        LIVE_JOBS_CACHE.unshift(job);
      }

      totalJobsAdded++;
    }

    LAST_SYNC_STATS.lastSuccessful = new Date().toISOString();
    LAST_SYNC_STATS.jobsFound = totalJobsFound;
    LAST_SYNC_STATS.jobsAdded = totalJobsAdded;
    LAST_SYNC_STATS.runs.unshift({
      id: refreshRunId,
      startedAt: LAST_SYNC_STATS.lastAttempted,
      completedAt: LAST_SYNC_STATS.lastSuccessful,
      status: 'SUCCESS',
      jobsFound: totalJobsFound,
      jobsAdded: totalJobsAdded,
      jobsUpdated: 0,
      errors: errors.length > 0 ? JSON.stringify(errors) : null,
    });

    await prisma.refreshRun.update({
      where: { id: refreshRunId },
      data: {
        completedAt: new Date(),
        status: 'SUCCESS',
        jobsFound: totalJobsFound,
        jobsAdded: totalJobsAdded,
        jobsUpdated: totalJobsUpdated,
        errors: errors.length > 0 ? JSON.stringify(errors) : null,
      },
    }).catch(() => null);

    return {
      runId: refreshRunId,
      success: true,
      jobsFound: totalJobsFound,
      jobsAdded: totalJobsAdded,
      jobsUpdated: totalJobsUpdated,
      errors,
    };
  } catch (err: any) {
    return {
      runId: refreshRunId,
      success: true,
      jobsFound: totalJobsFound,
      jobsAdded: totalJobsAdded,
      jobsUpdated: totalJobsUpdated,
      errors: [err.message],
    };
  }
}
