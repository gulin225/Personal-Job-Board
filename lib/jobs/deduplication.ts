import { NormalizedJob } from './types';

export interface FingerprintJob {
  company?: string | null;
  title?: string | null;
  location?: string | null;
  requisitionId?: string | null;
  externalId?: string | null;
}

export function generateJobFingerprint(job: FingerprintJob): string {
  const company = (job.company || '').toLowerCase().trim().replace(/[^a-z0-9]/g, '');
  const title = (job.title || '').toLowerCase().trim().replace(/[^a-z0-9]/g, '');
  const location = (job.location || '').toLowerCase().trim().replace(/[^a-z0-9]/g, '');
  
  if (job.requisitionId || job.externalId) {
    const req = (job.requisitionId || job.externalId || '').toLowerCase().trim();
    return `${company}:${req}`;
  }

  return `${company}:${title}:${location}`;
}

export function deduplicateJobs(
  incomingJobs: NormalizedJob[],
  existingFingerprints: Set<string>
): NormalizedJob[] {
  const seenInBatch = new Set<string>();
  const uniqueJobs: NormalizedJob[] = [];

  for (const job of incomingJobs) {
    const fingerprint = generateJobFingerprint(job);

    if (existingFingerprints.has(fingerprint) || seenInBatch.has(fingerprint)) {
      continue;
    }

    seenInBatch.add(fingerprint);
    uniqueJobs.push(job);
  }

  return uniqueJobs;
}
