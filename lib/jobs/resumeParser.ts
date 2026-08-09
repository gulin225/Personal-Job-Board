import { extractSkills, detectGraduationYear } from './skills';
import { CATEGORIES } from './relevance';

export interface ParsedResume {
  rawText: string;
  extractedSkills: string[];
  gradYear?: string;
  detectedCategories: string[];
  detectedRoles: string[];
  degree?: string;
}

export function parseResumeText(text: string): ParsedResume {
  const extractedSkills = extractSkills(text);
  const gradYear = detectGraduationYear(text);

  // Detect degree / major
  let degree = 'Electrical & Computer Engineering';
  if (/\b(?:electrical engineering|ee)\b/i.test(text)) degree = 'Electrical Engineering';
  else if (/\b(?:computer engineering|comp eng|ce)\b/i.test(text)) degree = 'Computer Engineering';
  else if (/\b(?:computer science|cs)\b/i.test(text)) degree = 'Computer Science';
  else if (/\b(?:robotics|mechatronics)\b/i.test(text)) degree = 'Robotics Engineering';

  // Detect matching categories from skills and text
  const detectedCategories: string[] = [];
  const textLower = text.toLowerCase();

  for (const cat of CATEGORIES) {
    const catLower = cat.toLowerCase();
    if (textLower.includes(catLower)) {
      detectedCategories.push(cat);
    }
  }

  // Fallback defaults if none matched explicitly
  if (detectedCategories.length === 0) {
    if (/\b(?:fpga|verilog|vhdl)\b/i.test(textLower)) detectedCategories.push('FPGA');
    if (/\b(?:embedded|c\+\+|arm|mcu|rtos)\b/i.test(textLower)) detectedCategories.push('Embedded Systems', 'Firmware');
    if (/\b(?:pcb|altium|schematic)\b/i.test(textLower)) detectedCategories.push('PCB / Electronics');
    if (/\b(?:robotics|ros)\b/i.test(textLower)) detectedCategories.push('Robotics');
  }

  // Detect target roles
  const detectedRoles: string[] = [];
  if (/\bintern(?:ship)?\b/i.test(textLower)) detectedRoles.push('Internship');
  if (/\bco-?op\b/i.test(textLower)) detectedRoles.push('Co-op');
  if (/\bnew grad(?:uate)?\b|\buniversity hire\b/i.test(textLower)) detectedRoles.push('New Grad');
  if (detectedRoles.length === 0) detectedRoles.push('Internship', 'Co-op', 'New Grad');

  return {
    rawText: text,
    extractedSkills: Array.from(new Set(extractedSkills)),
    gradYear: gradYear || '2026',
    detectedCategories: Array.from(new Set(detectedCategories)),
    detectedRoles,
    degree,
  };
}
