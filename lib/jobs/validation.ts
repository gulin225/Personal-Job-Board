import { CATEGORIES } from './relevance';

export const EMPLOYMENT_TYPES = ['Internship', 'Co-op', 'New Grad', 'Entry Level', 'Full Time'] as const;
export const WORK_ARRANGEMENTS = ['Remote', 'Hybrid', 'On-site'] as const;
export const WORKFLOW_STATUSES = ['New', 'Interested', 'Saved', 'Applied', 'Interview', 'Offer', 'Rejected', 'Not Interested'] as const;

export function isOneOf<T extends readonly string[]>(value: string, allowed: T): value is T[number] {
  return allowed.includes(value as T[number]);
}

export function parseSafeDate(value: unknown): Date | undefined {
  if (value === null || value === undefined || value === '') return undefined;
  const date = new Date(value as string | number | Date);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

export function requireHttpsUrl(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' ? url.toString() : undefined;
  } catch {
    return undefined;
  }
}

export function stripHtml(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&#39;/gi, "'")
    .replace(/&quot;/gi, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

export function isRelevantJob(category: string, relevanceScore: number): boolean {
  return relevanceScore >= 60 || (category !== 'Other Engineering' && relevanceScore >= 50);
}

export function isValidCategory(value: string): boolean {
  return isOneOf(value, CATEGORIES);
}
