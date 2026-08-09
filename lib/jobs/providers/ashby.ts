import { BaseJobProvider } from './base';
import { NormalizedJob, ProviderResult } from '../types';
import { extractSkills, detectGraduationYear, detectExperienceYears } from '../skills';
import { detectCategory, detectEmploymentType, calculateRelevanceScore } from '../relevance';
import { fetchProviderJson } from './utils';
import { parseSafeDate, requireHttpsUrl, stripHtml } from '../validation';

export class AshbyProvider implements BaseJobProvider {
  name = 'Ashby';

  async fetchJobs(companySlug: string, companyName: string): Promise<ProviderResult> {
    try {
      const url = `https://api.ashbyhq.com/posting-api/job-board/${companySlug}`;
      const response = await fetchProviderJson(url);

      if (!response.ok) {
        throw new Error(`Ashby API responded with HTTP ${response.status}`);
      }

      const data = await response.json();
      if (!data || !Array.isArray(data.jobs)) throw new Error('Ashby returned an invalid response shape');
      const rawJobs = Array.isArray(data?.jobs) ? data.jobs : [];
      const normalizedJobs: NormalizedJob[] = [];

      for (const item of rawJobs) {
        if (!item || item.id === undefined || typeof item.title !== 'string') continue;
        const title = item.title;
        const description = item.descriptionHtml ? stripHtml(item.descriptionHtml) : (item.department || '');
        const location = item.locationName || 'Multiple Locations';
        const applyUrl = requireHttpsUrl(item.applyUrl) || requireHttpsUrl(item.jobUrl) || `https://jobs.ashbyhq.com/${companySlug}/${item.id}`;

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
          postedAt: parseSafeDate(item.publishedAt),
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
