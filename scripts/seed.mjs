import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const SEED_JOBS = [
  {
    externalId: 'seed-001',
    company: 'NVIDIA',
    companyLogo: 'https://logo.clearbit.com/nvidia.com',
    title: 'FPGA & Digital Design Architecture Intern - Summer 2026',
    location: 'Santa Clara, CA',
    category: 'FPGA',
    employmentType: 'Internship',
    workArrangement: 'On-site',
    description: 'NVIDIA is seeking highly motivated ECE students to join our Architecture & RTL Verification team. You will work on next-generation GPU and AI accelerator hardware architectures using SystemVerilog, UVM, and Xilinx/Intel FPGA toolchains.',
    qualifications: 'Pursuing BS/MS in Electrical Engineering or Computer Engineering. Proficiency in SystemVerilog, Verilog, VHDL, and Python scripting.',
    preferredQualifications: 'Experience with FPGA synthesis, timing closure, PCIe protocols, or RISC-V processor cores.',
    skills: JSON.stringify(['SystemVerilog', 'Verilog', 'FPGA', 'ASIC', 'RTL', 'Python', 'C++']),
    graduationYear: '2027',
    expYears: '0-2 years',
    salaryMin: 52,
    salaryMax: 65,
    salaryCurrency: 'USD/hr',
    source: 'greenhouse',
    applyUrl: 'https://nvidia.wd5.myworkdayjobs.com/NVIDIAExternalCareerSite/job/USA-CA-Santa-Clara/FPGA-Intern_JR1982',
    postedAt: new Date(Date.now() - 1000 * 60 * 60 * 12),
    relevanceScore: 98,
    isSeed: true,
  },
  {
    externalId: 'seed-002',
    company: 'AMD',
    companyLogo: 'https://logo.clearbit.com/amd.com',
    title: 'Embedded Firmware Engineering Co-op / Intern',
    location: 'Austin, TX',
    category: 'Firmware',
    employmentType: 'Co-op',
    workArrangement: 'Hybrid',
    description: 'AMD is looking for an Embedded Firmware Co-op to develop low-level C code for microcontroller power management units, SOC boot code, and ARM Cortex-M firmware.',
    qualifications: 'Enrolled in Computer Engineering or Electrical Engineering. Solid C/C++ programming skills and understanding of microcontrollers (I2C, SPI, UART).',
    preferredQualifications: 'RTOS experience (FreeRTOS or Zephyr) and familiarity with oscilloscope/logic analyzer debugging.',
    skills: JSON.stringify(['C', 'C++', 'ARM', 'Microcontrollers', 'RTOS', 'SPI', 'I2C', 'Git']),
    graduationYear: '2026',
    expYears: '0-2 years',
    salaryMin: 48,
    salaryMax: 58,
    salaryCurrency: 'USD/hr',
    source: 'greenhouse',
    applyUrl: 'https://jobs.amd.com/job/Austin-Embedded-Firmware-Intern-TX',
    postedAt: new Date(Date.now() - 1000 * 60 * 60 * 24),
    relevanceScore: 95,
    isSeed: true,
  },
  {
    externalId: 'seed-003',
    company: 'Qualcomm',
    companyLogo: 'https://logo.clearbit.com/qualcomm.com',
    title: 'RF & Circuit Design Systems Engineering Intern',
    location: 'San Diego, CA',
    category: 'RF',
    employmentType: 'Internship',
    workArrangement: 'On-site',
    description: 'Join Qualcomm Snapdragon RF front-end team. Design, simulate, and test RF power amplifiers, LNAs, and PCB layout for 5G mmWave wireless communications systems.',
    qualifications: 'Pursuing BS or MS in EE. Coursework in electromagnetics, RF circuit design, microwave engineering, and MATLAB simulation.',
    preferredQualifications: 'Experience using Keysight ADS, Cadence Virtuoso, or HFSS.',
    skills: JSON.stringify(['RF', 'MATLAB', 'PCB', 'Cadence', 'DSP', 'C++']),
    graduationYear: '2027',
    expYears: '0-2 years',
    salaryMin: 45,
    salaryMax: 55,
    salaryCurrency: 'USD/hr',
    source: 'greenhouse',
    applyUrl: 'https://qualcomm.wd5.myworkdayjobs.com/External/job/San-Diego/RF-Intern_304912',
    postedAt: new Date(Date.now() - 1000 * 60 * 60 * 36),
    relevanceScore: 92,
    isSeed: true,
  },
  {
    externalId: 'seed-004',
    company: 'Apple',
    companyLogo: 'https://logo.clearbit.com/apple.com',
    title: 'Hardware Systems Integration Engineer (New Grad)',
    location: 'Cupertino, CA',
    category: 'Hardware',
    employmentType: 'New Grad',
    workArrangement: 'On-site',
    description: 'Apple Silicon Hardware Engineering team is hiring entry-level engineers to prototype and validate custom board schematics, high-speed PCB layouts, and power distribution networks.',
    qualifications: 'BS/MS in Electrical Engineering or Computer Engineering graduating Dec 2025 - May 2026. Hands-on experience with Altium or Cadence schematic capture.',
    preferredQualifications: 'Demonstrated PCB design project with microcontrollers or FPGAs.',
    skills: JSON.stringify(['PCB', 'Altium', 'Cadence', 'C', 'Microcontrollers', 'SPICE', 'Scope']),
    graduationYear: '2026',
    expYears: '0-2 years',
    salaryMin: 135000,
    salaryMax: 165000,
    salaryCurrency: 'USD/yr',
    source: 'custom',
    applyUrl: 'https://jobs.apple.com/en-us/details/20054321/hardware-systems-engineer',
    postedAt: new Date(Date.now() - 1000 * 60 * 60 * 48),
    relevanceScore: 96,
    isSeed: true,
  },
  {
    externalId: 'seed-005',
    company: 'Tesla',
    companyLogo: 'https://logo.clearbit.com/tesla.com',
    title: 'Robotics & Controls Software Intern - Autopilot & Automation',
    location: 'Palo Alto, CA',
    category: 'Robotics',
    employmentType: 'Internship',
    workArrangement: 'On-site',
    description: 'Work on Tesla Optimus humanoid robot and vehicle automation lines. Write real-time motion control algorithms, sensor fusion (IMU, lidar, camera), and ROS2 nodes.',
    qualifications: 'Enrolled in Computer Engineering, Robotics, or EE. Strong C++ and Python skills. Solid foundation in linear algebra, kinematics, and control theory.',
    preferredQualifications: 'Experience with ROS/ROS2, Gazebo simulation, or PyTorch.',
    skills: JSON.stringify(['C++', 'Python', 'ROS', 'Controls', 'Linux', 'PyTorch', 'Git']),
    graduationYear: '2027',
    expYears: '0-2 years',
    salaryMin: 46,
    salaryMax: 60,
    salaryCurrency: 'USD/hr',
    source: 'lever',
    applyUrl: 'https://www.tesla.com/careers/search/job/robotics-controls-intern-22104',
    postedAt: new Date(Date.now() - 1000 * 60 * 60 * 6),
    relevanceScore: 99,
    isSeed: true,
  },
  {
    externalId: 'seed-006',
    company: 'Texas Instruments',
    companyLogo: 'https://logo.clearbit.com/ti.com',
    title: 'Analog & Mixed-Signal IC Design Engineer (New Grad)',
    location: 'Dallas, TX',
    category: 'ASIC / VLSI',
    employmentType: 'New Grad',
    workArrangement: 'On-site',
    description: 'Design innovative analog circuits including ADCs, DACs, power management ICs, and operational amplifiers using advanced CMOS processes.',
    qualifications: 'BS or MS in Electrical Engineering. Coursework in analog integrated circuit design, semiconductor physics, and Cadence Virtuoso.',
    preferredQualifications: 'Experience with Spectre, SPICE simulation, and silicon characterization.',
    skills: JSON.stringify(['ASIC', 'Cadence', 'Semiconductor', 'SPICE', 'MATLAB', 'C++']),
    graduationYear: '2026',
    expYears: '0-2 years',
    salaryMin: 110000,
    salaryMax: 135000,
    salaryCurrency: 'USD/yr',
    source: 'custom',
    applyUrl: 'https://careers.ti.com/job/dallas/analog-ic-design-engineer/1234',
    postedAt: new Date(Date.now() - 1000 * 60 * 60 * 18),
    relevanceScore: 93,
    isSeed: true,
  },
  {
    externalId: 'seed-007',
    company: 'SpaceX',
    companyLogo: 'https://logo.clearbit.com/spacex.com',
    title: 'Avionics Embedded Software Engineer Intern',
    location: 'Hawthorne, CA',
    category: 'Embedded Systems',
    employmentType: 'Internship',
    workArrangement: 'On-site',
    description: 'Design and test safety-critical flight software running on Starship and Falcon 9 rocket avionics controllers. Write high-performance C and C++ on Embedded Linux & RTOS.',
    qualifications: 'Must be a US Citizen or Permanent Resident due to ITAR regulations. Pursuing degree in Computer Engineering, SWE, or EE. Exceptional C/C++ programming ability.',
    preferredQualifications: 'Demonstrated experience in microcontrollers, CAN bus, Linux kernel driver development, or satellite communications.',
    skills: JSON.stringify(['C', 'C++', 'Embedded Linux', 'RTOS', 'CAN', 'Linux', 'Git', 'Python']),
    graduationYear: '2026',
    expYears: '0-2 years',
    salaryMin: 50,
    salaryMax: 62,
    salaryCurrency: 'USD/hr',
    source: 'greenhouse',
    applyUrl: 'https://boards.greenhouse.io/spacex/jobs/5982341',
    postedAt: new Date(Date.now() - 1000 * 60 * 60 * 4),
    relevanceScore: 100,
    isSeed: true,
  },
  {
    externalId: 'seed-008',
    company: 'Intel',
    companyLogo: 'https://logo.clearbit.com/intel.com',
    title: 'Computer Architecture & Processor Microarchitecture Co-op',
    location: 'Hillsboro, OR',
    category: 'Computer Engineering',
    employmentType: 'Co-op',
    workArrangement: 'Hybrid',
    description: 'Work with Intel Core & Xeon architecture teams. Model branch predictors, cache hierarchies, and out-of-order execution pipelines using C++ and Python cycle-accurate simulators.',
    qualifications: 'Computer Engineering or Computer Science student. Deep understanding of computer architecture (RISC-V/x86), memory systems, and C++.',
    preferredQualifications: 'Experience with gem5, SystemC, or Verilog simulation.',
    skills: JSON.stringify(['Computer Architecture', 'C++', 'Python', 'RISC-V', 'Verilog', 'Linux']),
    graduationYear: '2027',
    expYears: '0-2 years',
    salaryMin: 44,
    salaryMax: 54,
    salaryCurrency: 'USD/hr',
    source: 'greenhouse',
    applyUrl: 'https://jobs.intel.com/en/job/hillsboro/computer-architecture-coop/10293',
    postedAt: new Date(Date.now() - 1000 * 60 * 60 * 72),
    relevanceScore: 94,
    isSeed: true,
  }
];

const WATCHLIST = [
  { companyName: 'NVIDIA', companySlug: 'nvidia', atsProvider: 'greenhouse' },
  { companyName: 'AMD', companySlug: 'amd', atsProvider: 'greenhouse' },
  { companyName: 'Intel', companySlug: 'intel', atsProvider: 'greenhouse' },
  { companyName: 'Qualcomm', companySlug: 'qualcomm', atsProvider: 'greenhouse' },
  { companyName: 'SpaceX', companySlug: 'spacex', atsProvider: 'greenhouse' },
  { companyName: 'Tesla', companySlug: 'tesla', atsProvider: 'lever' },
  { companyName: 'Apple', companySlug: 'apple', atsProvider: 'custom' },
  { companyName: 'Microsoft', companySlug: 'microsoft', atsProvider: 'custom' },
  { companyName: 'Google', companySlug: 'google', atsProvider: 'custom' },
  { companyName: 'Texas Instruments', companySlug: 'ti', atsProvider: 'custom' },
  { companyName: 'Lockheed Martin', companySlug: 'lockheedmartin', atsProvider: 'custom' },
  { companyName: 'Northrop Grumman', companySlug: 'northropgrumman', atsProvider: 'custom' },
  { companyName: 'RTX / Raytheon', companySlug: 'rtx', atsProvider: 'custom' },
  { companyName: 'Palantir', companySlug: 'palantir', atsProvider: 'lever' },
  { companyName: 'Linear', companySlug: 'linear', atsProvider: 'ashby' },
];

async function main() {
  console.log('Seeding database with ECE job postings and Watchlist companies...');

  for (const comp of WATCHLIST) {
    await prisma.companyWatchlist.upsert({
      where: { companySlug: comp.companySlug },
      update: comp,
      create: comp,
    });
  }

  for (const job of SEED_JOBS) {
    const existing = await prisma.job.findFirst({
      where: { company: job.company, title: job.title }
    });

    if (!existing) {
      const createdJob = await prisma.job.create({
        data: job
      });

      // Default user state: "New"
      await prisma.userJobState.create({
        data: {
          jobId: createdJob.id,
          status: 'New',
          isSaved: false,
          isHidden: false,
        }
      });
    }
  }

  console.log('Seeding complete successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
