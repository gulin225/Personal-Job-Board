import { NormalizedJob, ProviderResult } from '../types';

export interface BaseJobProvider {
  name: string;
  fetchJobs(companySlug: string, companyName: string): Promise<ProviderResult>;
}
