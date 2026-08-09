import { describe, it, expect } from 'vitest';
import { extractSkills, detectGraduationYear, detectExperienceYears } from '../lib/jobs/skills';
import { detectCategory, detectEmploymentType, calculateRelevanceScore } from '../lib/jobs/relevance';
import { generateJobFingerprint, deduplicateJobs } from '../lib/jobs/deduplication';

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
      { company: 'AMD', title: 'Firmware Engineer', location: 'Austin, TX', applyUrl: 'http://amd.com/1' },
      { company: 'AMD', title: 'Firmware Engineer', location: 'Austin, TX', applyUrl: 'http://amd.com/2' },
    ];
    const unique = deduplicateJobs(batch, new Set());
    expect(unique.length).toBe(1);
  });
});
