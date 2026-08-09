import { BaseJobProvider } from './base';
import { NormalizedJob, ProviderResult } from '../types';
import { extractSkills, detectGraduationYear, detectExperienceYears } from '../skills';
import { detectCategory, detectEmploymentType, calculateRelevanceScore } from '../relevance';

export class GreenhouseProvider implements BaseJobProvider {
  name = 'Greenhouse';

  async fetchJobs(companySlug: string, companyName: string): Promise<ProviderResult> {
    try {
      const url = `https://boards-api.greenhouse.io/v1/boards/${companySlug}/jobs?content=true`;
      const response = await fetch(url, {
        headers: { 'Accept': 'application/json' },
        next: { revalidate: 3600 }
      });

      if (!response.ok) {
        if (response.status === 404) {
          return { provider: this.name, company: companyName, status: 'SUCCESS', jobs: [] };
        }
        throw new Error(`Greenhouse API responded with HTTP ${response.status}`);
      }

      const data = await response.json();
      const rawJobs = data.jobs || [];
      const normalizedJobs: NormalizedJob[] = [];

      for (const item of rawJobs) {
        const title = item.title || '';
        const description = (item.content || '').replace(/<[^>]*>/g, ' '); // Strip HTML tags safely
        const location = item.location?.name || 'Multiple Locations';
        const applyUrl = item.absolute_url || `https://boards.greenhouse.io/${companySlug}/jobs/${item.id}`;
        
        const category = detectCategory(title, description);
        const employmentType = detectEmploymentType(title, description);
        const skills = extractSkills(`${title} ${description}`);
        const relevanceScore = calculateRelevanceScore({ title, description, category, employmentType });
        const gradYear = detectGraduationYear(description);
        const expYears = detectExperienceYears(description);
        
        let workArrangement: 'Remote' | 'Hybrid' | 'On-site' = 'On-site';
        if (/\bremote\b/i.test(location) || /\bremote\b/i.test(title)) workArrangement = 'Remote';
        else if (/\bhybrid\b/i.test(location) || /\bhybrid\b/i.test(title)) workArrangement = 'Hybrid';

        normalizedJobs.push({
          externalId: String(item.id),
          requisitionId: item.requisition_id ? String(item.requisition_id) : undefined,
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
          source: 'greenhouse',
          sourceUrl: url,
          applyUrl,
          postedAt: item.updated_at ? new Date(item.updated_at) : new Date(),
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
        errorMessage: err.message || 'Failed to fetch Greenhouse jobs',
      };
    }
  }
}
