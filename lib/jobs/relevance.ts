import { detectExperienceYears, extractSkills } from './skills';
import { hasSeniorTitle } from './experience';

export const CATEGORIES = [
  'Electrical Engineering',
  'Computer Engineering',
  'Software Engineering',
  'Embedded Systems',
  'Firmware',
  'Hardware',
  'FPGA',
  'ASIC / VLSI',
  'Semiconductor',
  'Robotics',
  'Controls',
  'Systems',
  'Test / Validation',
  'RF',
  'PCB / Electronics',
  'Cybersecurity',
  'Data / ML',
  'Other Engineering',
] as const;

export type JobCategory = typeof CATEGORIES[number];

export interface UserProfile {
  targetSkills?: string[];
  degree?: string;
  targetRoles?: string[];
  targetCategories?: string[];
  gradYear?: string;
}

export function detectCategory(title: string, description: string): JobCategory {
  const combined = `${title} ${description}`.toLowerCase();

  if (/\b(?:fpga|rtl|verilog|systemverilog|vhdl|digital design)\b/i.test(title)) return 'FPGA';
  if (/\b(?:firmware|embedded software|embedded c)\b/i.test(title)) return 'Firmware';
  if (/\b(?:embedded|mcu|rtos|microcontroller)\b/i.test(title)) return 'Embedded Systems';
  if (/\b(?:asic|vlsi|silicon|layout design)\b/i.test(title)) return 'ASIC / VLSI';
  if (/\b(?:pcb|altium|schematic|circuit design)\b/i.test(title)) return 'PCB / Electronics';
  if (/\b(?:rf|radio frequency|antenna|microwave)\b/i.test(title)) return 'RF';
  if (/\b(?:robotics|ros|autonomous|mechatronics)\b/i.test(title)) return 'Robotics';
  if (/\b(?:controls|control systems|plc|scada)\b/i.test(title)) return 'Controls';
  if (/\b(?:semiconductor|wafer|fab|foundry)\b/i.test(title)) return 'Semiconductor';
  if (/\b(?:hardware|hw|board design)\b/i.test(title)) return 'Hardware';
  if (/\b(?:test|validation|verification|qa engineer)\b/i.test(title)) return 'Test / Validation';
  if (/\b(?:cybersecurity|security engineer|cryptography|penetration)\b/i.test(title)) return 'Cybersecurity';
  if (/\b(?:data scientist|machine learning|ml engineer|ai engineer|deep learning)\b/i.test(title)) return 'Data / ML';
  if (/\b(?:electrical engineer|ee)\b/i.test(title)) return 'Electrical Engineering';
  if (/\b(?:computer engineer|ce)\b/i.test(title)) return 'Computer Engineering';
  if (/\b(?:software engineer|swe|full stack|backend|frontend)\b/i.test(title)) return 'Software Engineering';
  if (/\b(?:systems engineer)\b/i.test(title)) return 'Systems';

  // Fallback checks on description
  if (/\bfpga\b/i.test(combined)) return 'FPGA';
  if (/\bfirmware\b/i.test(combined)) return 'Firmware';
  if (/\bembedded\b/i.test(combined)) return 'Embedded Systems';
  if (/\bhardware\b/i.test(combined)) return 'Hardware';
  if (/\belectrical\b/i.test(combined)) return 'Electrical Engineering';
  if (/\bsoftware\b/i.test(combined)) return 'Software Engineering';

  return 'Other Engineering';
}

export function detectEmploymentType(title: string, description: string): 'Internship' | 'Co-op' | 'New Grad' | 'Entry Level' | 'Full Time' {
  const normalizedTitle = title.toLowerCase();

  if (/\bintern(?:ship)?\b/i.test(normalizedTitle)) return 'Internship';
  if (/\bco-?op\b/i.test(normalizedTitle)) return 'Co-op';
  if (/\bnew grad(?:uate)?\b|\buniversity hire\b|\bgraduate (?:program|engineer)\b/i.test(normalizedTitle)) return 'New Grad';
  if (/\bentry[- ]level\b|\bjunior\b/i.test(normalizedTitle) && !hasSeniorTitle(title)) return 'Entry Level';

  const experience = detectExperienceYears(description);
  if (!hasSeniorTitle(title) && ['0-2 years', '1+ years', '2+ years'].includes(experience || '')) {
    return 'Entry Level';
  }
  return 'Full Time';
}

export function calculateRelevanceScore(
  job: {
    title: string;
    description: string;
    category?: string;
    employmentType?: string;
  },
  userProfile?: UserProfile
): number {
  let score = 50;
  const text = `${job.title} ${job.description}`.toLowerCase();
  const title = job.title.toLowerCase();

  // If user provided profile preferences, calculate personalized match score
  if (userProfile && (userProfile.targetSkills?.length || userProfile.targetRoles?.length || userProfile.gradYear)) {
    let personalizedPoints = 0;
    let maxPoints = 0;

    // 1. Skill Overlap Match (40% weight)
    if (userProfile.targetSkills && userProfile.targetSkills.length > 0) {
      maxPoints += 40;
      const jobSkills = extractSkills(`${job.title} ${job.description}`);
      const jobSkillsLower = new Set(jobSkills.map((s) => s.toLowerCase()));
      const matched = userProfile.targetSkills.filter((sk) => jobSkillsLower.has(sk.toLowerCase()));
      const ratio = matched.length / userProfile.targetSkills.length;
      personalizedPoints += Math.round(ratio * 40);
    }

    // 2. Role Type Match (30% weight)
    if (userProfile.targetRoles && userProfile.targetRoles.length > 0) {
      maxPoints += 30;
      const empType = job.employmentType || detectEmploymentType(job.title, job.description);
      if (userProfile.targetRoles.includes(empType)) {
        personalizedPoints += 30;
      }
    }

    // 3. Category Match (20% weight)
    if (userProfile.targetCategories && userProfile.targetCategories.length > 0) {
      maxPoints += 20;
      const cat = job.category || detectCategory(job.title, job.description);
      if (userProfile.targetCategories.includes(cat)) {
        personalizedPoints += 20;
      }
    }

    // 4. Graduation Year Match (10% weight)
    if (userProfile.gradYear) {
      maxPoints += 10;
      if (text.includes(userProfile.gradYear)) {
        personalizedPoints += 10;
      }
    }

    if (maxPoints > 0) {
      score = Math.round((personalizedPoints / maxPoints) * 100);
    }
  } else {
    // High relevance ECE title terms
    if (/\b(electrical|computer|software|embedded|firmware|hardware|fpga|asic|rtl|robotics|controls|semiconductor)\b/.test(title)) {
      score += 20;
    }

    // Student / Early career boosts
    if (/\bintern(?:ship)?\b/.test(title)) score += 25;
    if (/\bco-?op\b/.test(title)) score += 25;
    if (/\bnew grad(?:uate)?\b|\buniversity hire\b/.test(title)) score += 20;
    if (/\bentry[- ]level\b/.test(title)) score += 15;

    // Key ECE skills boost
    const skills = extractSkills(job.description);
    score += Math.min(skills.length * 3, 20);
  }

  // Negative signals (Senior, Staff, Principal, Lead, Manager, Director)
  if (/\b(senior|sr\.?|staff|principal|director|manager|head of|vp|team lead|lead (?:software|hardware|firmware|systems?|engineering|developer|architect)|5\+ years|8\+ years|10\+ years)\b/.test(title)) {
    score -= 40;
  } else if (/\b(5\+ years|7\+ years|8\+ years|10\+ years)\b/.test(text)) {
    score -= 20;
  }

  // Non-engineering roles penalty
  if (/\b(marketing|sales|human resources|recruiter|accountant|financial analyst|legal|nurse)\b/.test(title)) {
    score -= 40;
  }

  return Math.max(0, Math.min(100, Math.round(score)));
}
