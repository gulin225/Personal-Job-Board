import { BaseJobProvider } from './base';
import { NormalizedJob, ProviderResult } from '../types';
import { extractSkills, detectGraduationYear, detectExperienceYears } from '../skills';
import { detectCategory, detectEmploymentType, calculateRelevanceScore } from '../relevance';

export class AshbyProvider implements BaseJobProvider {
  name = 'Ashby';

  async fetchJobs(companySlug: string, companyName: string): Promise<ProviderResult> {
    try {
      const url = `https://api.ashbyhq.com/posting-api/job-board/${companySlug}`;
      const response = await fetch(url, {
        headers: { 'Accept': 'application/json' },
        next: { revalidate: 3600 }
      });

      if (!response.ok) {
        if (response.status === 404) {
          return { provider: this.name, company: companyName, status: 'SUCCESS', jobs: [] };
        }
        throw new Error(`Ashby API responded with HTTP ${response.status}`);
      }

      const data = await response.json();
      const rawJobs = data.jobs || [];
      const normalizedJobs: NormalizedJob[] = [];

      for (const item of rawJobs) {
        const title = item.title || '';
        const description = item.descriptionHtml ? item.descriptionHtml.replace(/<[^>]*>/g, ' ') : (item.department || '');
        const location = item.locationName || 'Multiple Locations';
        const applyUrl = item.applyUrl || item.jobUrl || `https://jobs.ashbyhq.com/${companySlug}/${item.id}`;

        const category = detectCategory(title, description);
        const employmentType = detectEmploymentType(title, description);
        const skills = extractSkills(`${title} ${description}`);
        const relevanceScore = calculateRelevanceScore({ title, description, category, employmentType });
        const gradYear = detectGraduationYear(description);
        const expYears = detectExperienceYears(description);

        let workArrangement: 'Remote' | 'Hybrid' | 'On-site' = 'On-site';
        if (item.isRemote || /\bremote\b/i.test(location)) workArrangement = 'Remote';
        else if (/\bhybrid\b/i.test(location)) workArrangement = 'Hybrid';

        normalizedJobs.push({
          externalId: String(item.id),
          company: companyName,
          title,
          location,
          category,
          employmentType,
          workArrangement,
          description: description || `${title} at ${companyName}`,
          qualifications: description.slice(0, 1000),
          skills,
          graduationYear: gradYear,
          expYears,
          source: 'ashby',
          sourceUrl: url,
          applyUrl,
          postedAt: item.publishedAt ? new Date(item.publishedAt) : new Date(),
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
        errorMessage: err.message || 'Failed to fetch Ashby jobs',
      };
    }
  }
}
