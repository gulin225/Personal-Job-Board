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

export function isRelevantJob(title: string, category: string, relevanceScore: number): boolean {
  const normalizedTitle = title.toLowerCase();
  const clearlyNonTechnical = /\b(?:sales|marketing|recruit(?:er|ing)?|talent|human resources|account(?:ant|ing)|finance|legal|counsel|policy|communications?|customer support|business development|people operations|facilities specialist)\b/i;
  if (clearlyNonTechnical.test(normalizedTitle)) return false;

  // Descriptions commonly contain company-wide engineering boilerplate. A
  // technical signal in the title prevents those paragraphs from turning
  // every finance, operations, or administrative role into an ECE job.
  const technicalTitle = /\b(?:engineer(?:ing)?|developer|programmer|firmware|embedded|hardware|software|electrical|electronics|fpga|asic|rtl|vlsi|silicon|semiconductor|robotics?|controls?|systems?|validation|verification|test|quality assurance|rf|antenna|pcb|avionics|autonomy|machine learning|data scien(?:ce|tist)|cybersecurity|security|technician|technical|technology|design|manufacturing|research)\b/i;
  if (!technicalTitle.test(normalizedTitle)) return false;

  return relevanceScore >= 45 || category !== 'Other Engineering';
}

export function isValidCategory(value: string): boolean {
  return isOneOf(value, CATEGORIES);
}
