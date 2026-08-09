import { describe, it, expect } from 'vitest';
import { extractSkills, detectGraduationYear, detectExperienceYears } from '../lib/jobs/skills';
import { detectCategory, detectEmploymentType, calculateRelevanceScore } from '../lib/jobs/relevance';
import { generateJobFingerprint, deduplicateJobs } from '../lib/jobs/deduplication';
import { isRelevantJob, parseSafeDate, requireHttpsUrl, stripHtml } from '../lib/jobs/validation';
import { acceptedExperienceLabels, hasSeniorTitle } from '../lib/jobs/experience';

describe('ECE Skills Extraction', () => {
  it('extracts ECE hardware and software keywords correctly', () => {
    const text = 'Seeking an FPGA intern with SystemVerilog, VHDL, C++, Embedded Linux, and ARM experience.';
    const skills = extractSkills(text);
    expect(skills).toContain('FPGA');
    expect(skills).toContain('SystemVerilog');
    expect(skills).toContain('VHDL');
    expect(skills).toContain('C++');
    expect(skills).toContain('Embedded Linux');
    expect(skills).toContain('ARM');
  });

  it('detects graduation year from job text', () => {
    const text = 'Applicants must be graduating between December 2026 and May 2027 in Electrical Engineering.';
    const gradYear = detectGraduationYear(text);
    expect(gradYear).toBe('2026');
  });

  it('detects experience level', () => {
    const text = 'Requires 0-2 years of experience in microcontroller firmware design.';
    const exp = detectExperienceYears(text);
    expect(exp).toBe('0-2 years');
  });

  it('does not match short skills inside ordinary prose', () => {
    const skills = extractSkills('We can build reliable products with careful planning.');
    expect(skills).not.toContain('C');
    expect(skills).not.toContain('CAN');
  });

  it('extracts uppercase short skills and cloud platforms', () => {
    const skills = extractSkills('C, CAN bus, AWS, and Azure are used in this system.');
    expect(skills).toEqual(expect.arrayContaining(['C', 'CAN', 'AWS', 'Azure']));
  });
});

describe('Category & Employment Type Detection', () => {
  it('categorizes FPGA and RTL jobs correctly', () => {
    const title = 'RTL Digital Design Engineer Intern';
    const desc = 'Work on Verilog and Xilinx FPGAs.';
    expect(detectCategory(title, desc)).toBe('FPGA');
  });

  it('categorizes Firmware jobs correctly', () => {
    const title = 'Embedded Firmware Engineer Co-op';
    const desc = 'C programming for ARM Cortex MCUs.';
    expect(detectCategory(title, desc)).toBe('Firmware');
  });

  it('detects internship employment type', () => {
    const title = 'Hardware Engineering Summer Intern 2026';
    expect(detectEmploymentType(title, '')).toBe('Internship');
  });

  it('handles an en dash in entry-level experience', () => {
    expect(detectEmploymentType('Controls Engineer', 'Requires 0–2 years of experience.')).toBe('Entry Level');
  });

  it.each([
    ['Hardware Systems Engineer', 'Hardware'],
    ['Embedded Software Engineer', 'Firmware'],
    ['Design Verification Engineer', 'Test / Validation'],
    ['Silicon Engineer', 'ASIC / VLSI'],
    ['Validation Engineer', 'Test / Validation'],
    ['Controls Engineer', 'Controls'],
  ])('categorizes ambiguous title %s', (title, expected) => {
    expect(detectCategory(title, '')).toBe(expected);
  });
});

describe('Relevance Scoring Engine', () => {
  it('gives high match score for ECE student internships', () => {
    const job = {
      title: 'Embedded Systems & FPGA Engineering Intern',
      description: 'SystemVerilog, C, ARM, microcontrollers, 0-2 years experience.',
      category: 'Embedded Systems',
      employmentType: 'Internship',
    };
    const score = calculateRelevanceScore(job);
    expect(score).toBeGreaterThanOrEqual(90);
  });

  it('penalizes senior manager positions', () => {
    const job = {
      title: 'Senior Staff Manager of Global Hardware Engineering',
      description: '10+ years experience leading chip teams.',
      category: 'Hardware',
      employmentType: 'Full Time',
    };
    const score = calculateRelevanceScore(job);
    expect(score).toBeLessThan(50);
  });
});

describe('Deduplication Engine', () => {
  it('generates matching fingerprints for duplicate postings', () => {
    const job1 = { company: 'NVIDIA', requisitionId: 'REQ-1234' };
    const job2 = { company: 'nvidia', requisitionId: 'req-1234' };
    expect(generateJobFingerprint(job1)).toBe(generateJobFingerprint(job2));
  });

  it('filters out duplicate jobs in a batch', () => {
    const batch: any[] = [
      { company: 'AMD', title: 'Firmware Engineer', location: 'Austin, TX', applyUrl: 'https://jobs.amd.com/role/1?source=a' },
      { company: 'AMD', title: 'Firmware Engineer', location: 'Austin, TX', applyUrl: 'https://jobs.amd.com/role/1?source=b' },
    ];
    const unique = deduplicateJobs(batch, new Set());
    expect(unique.length).toBe(1);
  });

  it('canonicalizes apply URLs when provider ids are unavailable', () => {
    const first = { company: 'Example', applyUrl: 'https://jobs.example.com/role/123?ref=feed#apply' };
    const second = { company: 'example', applyUrl: 'https://jobs.example.com/role/123/' };
    expect(generateJobFingerprint(first)).toBe(generateJobFingerprint(second));
  });
});

describe('Provider input validation', () => {
  it('accepts valid dates and safely rejects invalid dates', () => {
    expect(parseSafeDate('2026-08-09T12:00:00Z')?.toISOString()).toBe('2026-08-09T12:00:00.000Z');
    expect(parseSafeDate('not-a-date')).toBeUndefined();
  });

  it('only accepts HTTPS application URLs', () => {
    expect(requireHttpsUrl('https://jobs.example.com/123')).toBe('https://jobs.example.com/123');
    expect(requireHttpsUrl('javascript:alert(1)')).toBeUndefined();
    expect(requireHttpsUrl('http://jobs.example.com/123')).toBeUndefined();
  });

  it('removes executable and formatting HTML from descriptions', () => {
    expect(stripHtml('<p>Hello <strong>engineer</strong></p><script>alert(1)</script>')).toBe('Hello engineer');
  });
});

describe('Engineering relevance gate', () => {
  it('rejects nontechnical roles even when descriptions caused a technical category', () => {
    expect(isRelevantJob('Manager, Inside Sales', 'Software Engineering', 75)).toBe(false);
    expect(isRelevantJob('Associate Recruiter', 'Hardware', 70)).toBe(false);
    expect(isRelevantJob('Accounting Intern', 'Software Engineering', 78)).toBe(false);
  });

  it('keeps technical early-career roles', () => {
    expect(isRelevantJob('Electrical Engineer Intern', 'Electrical Engineering', 90)).toBe(true);
    expect(isRelevantJob('Firmware Validation Engineer I', 'Firmware', 70)).toBe(true);
  });
});

describe('Experience filtering', () => {
  it('keeps the entry-level filter strict', () => {
    expect(acceptedExperienceLabels(0)).toEqual(['0-2 years', '0+ years', '1+ years', '2+ years']);
    expect(acceptedExperienceLabels(0)).not.toContain('5+ years');
  });

  it('does not let an internship mention override a senior requirement', () => {
    const description = 'Mentor our internship cohort. Requires 8+ years of relevant experience.';
    expect(detectExperienceYears(description)).toBe('8+ years');
    expect(detectEmploymentType('Senior Software Engineer', description)).toBe('Full Time');
  });

  it('classifies explicit zero-to-two-year roles as entry level', () => {
    const description = 'Candidates should have 0–2 years of relevant experience.';
    expect(detectExperienceYears(description)).toBe('0-2 years');
    expect(detectEmploymentType('Controls Engineer', description)).toBe('Entry Level');
  });

  it.each([
    'Senior Firmware Engineer',
    'Staff Electrical Engineer',
    'Principal Systems Engineer',
    'Engineering Manager',
    'Lead Engineer, Embedded Systems',
    'Sr Linux Administrator',
    'Mechanical Engineer II',
  ])('recognizes senior title %s', (title) => {
    expect(hasSeniorTitle(title)).toBe(true);
  });

  it('does not treat lead-acid battery work as seniority', () => {
    expect(hasSeniorTitle('Lead-Acid Battery Test Engineer')).toBe(false);
  });
});
