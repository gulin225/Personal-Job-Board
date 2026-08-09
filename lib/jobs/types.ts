export interface NormalizedJob {
  externalId?: string;
  requisitionId?: string;
  company: string;
  companyLogo?: string;
  title: string;
  location: string;
  category: string;
  subcategory?: string;
  employmentType: 'Internship' | 'Co-op' | 'New Grad' | 'Entry Level' | 'Full Time';
  workArrangement: 'Remote' | 'Hybrid' | 'On-site';
  description: string;
  qualifications?: string;
  preferredQualifications?: string;
  skills: string[];
  degreeRequirements?: string;
  graduationYear?: string;
  expYears?: string;
  citizenshipRequirement?: string;
  securityClearance?: string;
  salaryMin?: number;
  salaryMax?: number;
  salaryCurrency?: string;
  source: string;
  sourceUrl?: string;
  applyUrl: string;
  postedAt?: Date;
  expiresAt?: Date;
  relevanceScore?: number;
  isSeed?: boolean;
}

export interface WatchlistCompany {
  companyName: string;
  companySlug: string;
  atsProvider: 'greenhouse' | 'lever' | 'ashby' | 'custom';
  boardUrl?: string;
}

export interface ProviderResult {
  provider: string;
  company: string;
  status: 'SUCCESS' | 'ERROR';
  jobs: NormalizedJob[];
  errorMessage?: string;
}
