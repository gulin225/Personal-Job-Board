const SKILL_PATTERNS: { name: string; regex: RegExp }[] = [
  { name: 'C', regex: /\bC\b(?!#|\+\+)/ },
  { name: 'C++', regex: /\bC\+\+(?!\+)/i },
  { name: 'Python', regex: /\bPython\b/i },
  { name: 'Java', regex: /\bJava\b(?!script)/i },
  { name: 'JavaScript', regex: /\bJavaScript\b|\bJS\b/i },
  { name: 'TypeScript', regex: /\bTypeScript\b|\bTS\b/i },
  { name: 'React', regex: /\bReact(?:\.js)?\b/i },
  { name: 'Linux', regex: /\bLinux\b/i },
  { name: 'Git', regex: /\bGit\b/i },
  { name: 'MATLAB', regex: /\bMATLAB\b/i },
  { name: 'Simulink', regex: /\bSimulink\b/i },
  { name: 'Verilog', regex: /\bVerilog\b/i },
  { name: 'SystemVerilog', regex: /\bSystemVerilog\b/i },
  { name: 'VHDL', regex: /\bVHDL\b/i },
  { name: 'FPGA', regex: /\bFPGA\b|\bFPGAs\b/i },
  { name: 'ASIC', regex: /\bASIC\b|\bASICs\b/i },
  { name: 'RTL', regex: /\bRTL\b/i },
  { name: 'Digital Design', regex: /\bDigital Design\b/i },
  { name: 'PCB', regex: /\bPCB\b|\bPCBs\b/i },
  { name: 'Altium', regex: /\bAltium\b/i },
  { name: 'Cadence', regex: /\bCadence\b/i },
  { name: 'Synopsys', regex: /\bSynopsys\b/i },
  { name: 'ARM', regex: /\bARM\b/i },
  { name: 'STM32', regex: /\bSTM32\b/i },
  { name: 'Microcontrollers', regex: /\bMicrocontroller\b|\bMicrocontrollers\b|\bMCU\b|\bMCUs\b/i },
  { name: 'RTOS', regex: /\bRTOS\b|\bFreeRTOS\b/i },
  { name: 'Embedded Linux', regex: /\bEmbedded Linux\b|\bYocto\b/i },
  { name: 'ROS', regex: /\bROS\b|\bROS2\b|\bRobot Operating System\b/i },
  { name: 'DSP', regex: /\bDSP\b|\bDigital Signal Processing\b/i },
  { name: 'RF', regex: /\bRF\b|\bRadio Frequency\b/i },
  { name: 'CUDA', regex: /\bCUDA\b/i },
  { name: 'PyTorch', regex: /\bPyTorch\b/i },
  { name: 'TensorFlow', regex: /\bTensorFlow\b/i },
  { name: 'Docker', regex: /\bDocker\b/i },
  { name: 'RISC-V', regex: /\bRISC-V\b|\bRISCV\b/i },
  { name: 'Assembly', regex: /\bAssembly\b|\bx86\b/i },
  { name: 'I2C', regex: /\bI2C\b|\bI²C\b/i },
  { name: 'SPI', regex: /\bSPI\b/i },
  { name: 'UART', regex: /\bUART\b/i },
  { name: 'CAN', regex: /\bCAN(?:\s?bus)?\b/ },
  { name: 'PCIe', regex: /\bPCIe\b|\bPCI Express\b/i },
  { name: 'SoC', regex: /\bSoC\b|\bSystem-on-Chip\b/i },
  { name: 'AWS', regex: /\bAWS\b|\bAmazon Web Services\b/i },
  { name: 'Azure', regex: /\bAzure\b/i },
];

export function extractSkills(text: string): string[] {
  if (!text) return [];
  const found = new Set<string>();

  for (const { name, regex } of SKILL_PATTERNS) {
    if (regex.test(text)) {
      found.add(name);
    }
  }

  return Array.from(found);
}

export function detectGraduationYear(text: string): string | undefined {
  if (!text) return undefined;
  const match = text.match(/(?:graduat(?:ing|e|ion)|degree|class of)\s*(?:between|in|by)?\s*(?:December|Dec|May|June|Spring|Summer|Fall|Winter)?\s*(202[4-8])/i);
  if (match) return match[1];
  const simpleMatch = text.match(/\b(202[5-8])\s*(?:graduate|grad|graduating)\b/i);
  return simpleMatch ? simpleMatch[1] : undefined;
}

export function detectExperienceYears(text: string): string | undefined {
  if (!text) return undefined;

  // An unrelated mention of an internship or "entry-level" tooling must not
  // override an explicit experience requirement for the role.
  const minimums = Array.from(text.matchAll(
    /\b(\d{1,2})\s*(?:\+|[-–—]\s*\d{1,2}|to\s+\d{1,2})?\s*years?\s+(?:of\s+)?(?:\w+\s+){0,3}experience\b/gi,
  )).map((match) => Number.parseInt(match[1], 10));

  if (minimums.length) {
    const minimum = Math.max(...minimums);
    return minimum === 0 ? '0-2 years' : `${minimum}+ years`;
  }

  if (/\b(?:zero|0)\s*(?:[-–—]|to)?\s*(?:1|2|two)?\s*years?\s+(?:of\s+)?experience\b/i.test(text)) {
    return '0-2 years';
  }
  return undefined;
}
