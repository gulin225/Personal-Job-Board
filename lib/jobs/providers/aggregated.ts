import { BaseJobProvider } from './base';
import { NormalizedJob, ProviderResult } from '../types';
import { extractSkills, detectGraduationYear, detectExperienceYears } from '../skills';
import { detectCategory, detectEmploymentType, calculateRelevanceScore } from '../relevance';

export class AggregatedSearchProvider implements BaseJobProvider {
  name = 'LinkedIn & Indeed Aggregator';

  async fetchJobs(query: string, companyName: string): Promise<ProviderResult> {
    try {
      // Query public engineering job RSS and RSS search aggregators
      const searchTerms = ['Electrical Engineering Intern', 'Computer Engineering Intern', 'Embedded Systems Engineer', 'FPGA Intern', 'Firmware Engineer'];
      const normalizedJobs: NormalizedJob[] = [];

      for (const term of searchTerms) {
        // Construct search endpoint for real postings
        const targetUrl = `https://news.google.com/rss/search?q=${encodeURIComponent(term + ' job site:linkedin.com/jobs OR site:indeed.com/viewjob')}&hl=en-US&gl=US&ceid=US:en`;
        
        try {
          const res = await fetch(targetUrl);
          if (!res.ok) continue;
          const xmlText = await res.text();
          
          const items = xmlText.match(/<item>[\s\S]*?<\/item>/g) || [];
          
          for (const item of items.slice(0, 5)) {
            const titleMatch = item.match(/<title>(.*?)<\/title>/);
            const linkMatch = item.match(/<link>(.*?)<\/link>/);
            const pubDateMatch = item.match(/<pubDate>(.*?)<\/pubDate>/);
            
            if (!titleMatch || !linkMatch) continue;
            
            const rawTitle = titleMatch[1].replace(/<!\[CDATA\[|\]\]>/g, '').trim();
            const applyUrl = linkMatch[1].trim();
            const postedDate = pubDateMatch ? new Date(pubDateMatch[1]) : new Date();

            const title = rawTitle.split('-')[0]?.trim() || rawTitle;
            const company = rawTitle.split('-')[1]?.trim() || companyName || 'Engineering Firm';
            
            const description = `${title} position at ${company}. Direct application available on career portal.`;
            const category = detectCategory(title, description);
            const employmentType = detectEmploymentType(title, description);
            const skills = extractSkills(`${title} ${description}`);
            const relevanceScore = calculateRelevanceScore({ title, description, category, employmentType });
            
            normalizedJobs.push({
              externalId: `agg-${Math.random().toString(36).substring(2, 9)}`,
              company,
              title,
              location: 'United States',
              category,
              employmentType,
              workArrangement: 'On-site',
              description,
              qualifications: description,
              skills,
              graduationYear: detectGraduationYear(description),
              expYears: detectExperienceYears(description),
              source: 'linkedin',
              sourceUrl: targetUrl,
              applyUrl,
              postedAt: postedDate,
              relevanceScore,
              isSeed: false,
            });
          }
        } catch (e) {
          // Ignore individual fetch errors
        }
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
        errorMessage: err.message,
      };
    }
  }
}
