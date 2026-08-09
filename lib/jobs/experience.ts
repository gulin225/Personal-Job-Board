export const EARLY_CAREER_EMPLOYMENT_TYPES = ['Internship', 'Co-op', 'New Grad', 'Entry Level'] as const;

// Kept as phrases so the same list can be translated into Prisma `contains`
// filters. Generic "lead" is intentionally excluded to avoid roles such as
// Lead-Acid Battery Engineer.
export const SENIOR_TITLE_TERMS = [
  'senior',
  'sr ',
  'sr.',
  'sr-',
  'sr/',
  'staff',
  'principal',
  'director',
  'manager',
  'head of',
  'vice president',
  'vp ',
  'vp,',
  'team lead',
  'tech lead',
  'engineering lead',
  'lead engineer',
  'lead software',
  'lead hardware',
  'lead systems',
  'lead electrical',
  'lead firmware',
  'lead embedded',
  'architect',
  'engineer ii',
  'engineer iii',
  'engineer iv',
  'engineer v',
  'developer ii',
  'developer iii',
  'developer iv',
  'swe ii',
  'swe iii',
  'swe iv',
  'level 3',
  'level 4',
  'level 5',
  'lvl 3',
  'lvl 4',
  'lvl 5',
] as const;

export const SENIOR_EXP_LABELS = [
  '5+ years',
  '6+ years',
  '7+ years',
  '8+ years',
  '9+ years',
  '10+ years',
  '12+ years',
  '15+ years',
  '20+ years',
] as const;

export function acceptedExperienceLabels(maximumYears: number): string[] {
  if (maximumYears === 0) return ['0-2 years', '0+ years', '1+ years', '2+ years'];
  return [
    '0-2 years',
    ...Array.from({ length: maximumYears + 1 }, (_, year) => `${year}+ years`),
  ];
}

export function hasSeniorTitle(title: string): boolean {
  const normalized = title.toLowerCase();
  return SENIOR_TITLE_TERMS.some((term) => normalized.includes(term))
    || /\bsr\s*[,/-]/i.test(title)
    || /\b(?:level|lvl)\s*[3-9]\b/i.test(title);
}
