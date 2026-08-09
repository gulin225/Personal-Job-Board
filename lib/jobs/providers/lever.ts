import { BaseJobProvider } from './base';
import { NormalizedJob, ProviderResult } from '../types';
import { extractSkills, detectGraduationYear, detectExperienceYears } from '../skills';
import { detectCategory, detectEmploymentType, calculateRelevanceScore } from '../relevance';

export class LeverProvider implements BaseJobProvider {
  name = 'Lever';

  async fetchJobs(companySlug: string, companyName: string): Promise<ProviderResult> {
    try {
      const url = `https://api.lever.co/v0/postings/${companySlug}?mode=json`;
      const response = await fetch(url, {
        headers: { 'Accept': 'application/json' },
        next: { revalidate: 3600 }
      });

      if (!response.ok) {
        if (response.status === 404) {
          return { provider: this.name, company: companyName, status: 'SUCCESS', jobs: [] };
        }
        throw new Error(`Lever API responded with HTTP ${response.status}`);
      }

      const rawJobs = await response.json();
      if (!Array.isArray(rawJobs)) {
        return { provider: this.name, company: companyName, status: 'SUCCESS', jobs: [] };
      }

      const normalizedJobs: NormalizedJob[] = [];

      for (const item of rawJobs) {
        const title = item.text || '';
        const description = item.descriptionPlain || item.description || '';
        const location = item.categories?.location || 'Multiple Locations';
        const applyUrl = item.applyUrl || item.hostedUrl || `https://jobs.lever.co/${companySlug}/${item.id}`;

        const category = detectCategory(title, description);
        const employmentType = detectEmploymentType(title, description);
        const skills = extractSkills(`${title} ${description}`);
        const relevanceScore = calculateRelevanceScore({ title, description, category, employmentType });
        const gradYear = detectGraduationYear(description);
        const expYears = detectExperienceYears(description);

        let workArrangement: 'Remote' | 'Hybrid' | 'On-site' = 'On-site';
        const commitment = item.categories?.all || [];
        if (/\bremote\b/i.test(location) || commitment.some((c: string) => /\bremote\b/i.test(c))) {
          workArrangement = 'Remote';
        } else if (/\bhybrid\b/i.test(location)) {
          workArrangement = 'Hybrid';
        }

        normalizedJobs.push({
          externalId: String(item.id),
          company: companyName,
          title,
          location,
          category,
          employmentType,
          workArrangement,
          description,
          qualifications: description.slice(0, 1000),
          skills,
          graduationYear: gradYear,
          expYears,
          source: 'lever',
          sourceUrl: url,
          applyUrl,
          postedAt: item.createdAt ? new Date(item.createdAt) : new Date(),
          relevanceScore,
          isSeed: false,
        });
      }

      return {
        provider: this.name,
        company: companyName,
        status: 'SUCCESS',
        jobs: normalizedJobs,
      };
    } catch (err: any) {
      return {
        provider: this.name,
        company: companyName,
        status: 'ERROR',
        jobs: [],
        errorMessage: err.message || 'Failed to fetch Lever jobs',
      };
    }
  }
}
