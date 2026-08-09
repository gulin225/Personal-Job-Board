export const EARLY_CAREER_EMPLOYMENT_TYPES = ['Internship', 'Co-op', 'New Grad', 'Entry Level'] as const;

// Kept as phrases so the same list can be translated into Prisma `contains`
// filters. Generic "lead" is intentionally excluded to avoid roles such as
// Lead-Acid Battery Engineer.
export const SENIOR_TITLE_TERMS = [
  'senior',
  'sr ',
  'sr.',
  'staff',
  'principal',
  'director',
  'manager',
  'head of',
  'vice president',
  'team lead',
  'tech lead',
  'engineering lead',
  'lead engineer',
  'engineer ii',
  'engineer iii',
  'engineer iv',
  'developer ii',
  'developer iii',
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
