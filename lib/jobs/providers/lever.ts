import { BaseJobProvider } from './base';
import { NormalizedJob, ProviderResult } from '../types';
import { extractSkills, detectGraduationYear, detectExperienceYears } from '../skills';
import { detectCategory, detectEmploymentType, calculateRelevanceScore } from '../relevance';
import { fetchProviderJson } from './utils';
import { parseSafeDate, requireHttpsUrl, stripHtml } from '../validation';

export class LeverProvider implements BaseJobProvider {
  name = 'Lever';

  async fetchJobs(companySlug: string, companyName: string): Promise<ProviderResult> {
    try {
      const url = `https://api.lever.co/v0/postings/${companySlug}?mode=json`;
      const response = await fetchProviderJson(url);

      if (!response.ok) {
        throw new Error(`Lever API responded with HTTP ${response.status}`);
      }

      const rawJobs = await response.json();
      if (!Array.isArray(rawJobs)) {
        throw new Error('Lever returned an invalid response shape');
      }

      const normalizedJobs: NormalizedJob[] = [];

      for (const item of rawJobs) {
        if (!item || item.id === undefined || typeof item.text !== 'string') continue;
        const title = item.text;
        const description = item.descriptionPlain || stripHtml(item.description);
        const location = item.categories?.location || 'Multiple Locations';
        const applyUrl = requireHttpsUrl(item.applyUrl) || requireHttpsUrl(item.hostedUrl) || `https://jobs.lever.co/${companySlug}/${item.id}`;

        const category = detectCategory(title, description);
        const employmentType = detectEmploymentType(title, description);
        const skills = extractSkills(`${title} ${description}`);
        const relevanceScore = calculateRelevanceScore({ title, description, category, employmentType });
        const gradYear = detectGraduationYear(description);
        const expYears = detectExperienceYears(description);

        let workArrangement: 'Remote' | 'Hybrid' | 'On-site' = 'On-site';
        const commitment = Array.isArray(item.categories?.all) ? item.categories.all : [];
        if (item.workplaceType === 'remote' || /\bremote\b/i.test(location) || commitment.some((c: string) => /\bremote\b/i.test(c))) {
          workArrangement = 'Remote';
        } else if (item.workplaceType === 'hybrid' || /\bhybrid\b/i.test(location)) {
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
          postedAt: parseSafeDate(item.createdAt),
          salaryMin: typeof item.salaryRange?.min === 'number' ? item.salaryRange.min : undefined,
          salaryMax: typeof item.salaryRange?.max === 'number' ? item.salaryRange.max : undefined,
          salaryCurrency: typeof item.salaryRange?.currency === 'string' ? item.salaryRange.currency : undefined,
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
