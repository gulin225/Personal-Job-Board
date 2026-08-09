# ECE Personal Engineering Job Board

A polished, production-ready **Personal Engineering Job Board & Opportunity Command Center** tailored for Electrical and Computer Engineering (ECE) students to discover, track, and apply for internships, co-ops, new-grad, and early-career opportunities.

## Key Features

- **Automatic Job Discovery**: Periodically fetches real job postings from public ATS APIs (Greenhouse, Lever, Ashby, and curated ECE feeds).
- **ECE Relevance Scoring Engine**: Algorithms tailor match scores based on key ECE skills (Verilog, SystemVerilog, FPGA, C/C++, Embedded, RTL, ASIC, PCB, ROS, ARM, RTOS) while penalizing 5+ yr senior/manager positions.
- **Filtering & Search**: Filter by 18 engineering categories, employment types (Internship, Co-op, New Grad, Entry Level), work arrangement (Remote, Hybrid, On-site), location, date posted, and keyword search.
- **Table & Card Views**: Switch seamlessly between Card View and high-density Table View (persisted in preferences).
- **Student Workflows**: Application Tracker (`/applications`), Saved Bookmarks (`/saved`), Hidden Jobs (`/hidden`), and direct company application links.
- **Sync & Health Dashboard**: View sync logs, crawler health, rate limits, and run manual refresh syncs (`/admin/sync`).
- **Dark / Light Theme**: Premium Linear/Vercel-inspired UI aesthetic.

## Tech Stack

- **Framework**: Next.js 14 (App Router) & TypeScript
- **Styling**: Tailwind CSS & Lucide Icons
- **Database**: Prisma ORM (SQLite for local dev, PostgreSQL for production on Vercel)
- **Scheduling**: Vercel Cron (`/api/cron/refresh`)
- **Testing**: Vitest unit testing suite

---

## Local Development Setup

### Prerequisites

- Node.js v18+ or v20+ / v24+
- npm or pnpm / yarn
- Git

### Quick Start

1. **Clone Repository**:
   ```bash
   git clone https://github.com/gulin225/Personal-Job-Board.git
   cd Personal-Job-Board
   ```

2. **Install Dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

4. **Initialize Database & Seed Sample Jobs**:
   ```bash
   npx prisma db push
   npm run db:seed
   ```

5. **Run Development Server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

6. **Run Unit Tests**:
   ```bash
   npm test
   ```

---

## Documentation

- [VERCEL_SETUP.md](file:///c:/Users/gguli/OneDrive/Documents/GitHub/Personal-Job-Board/VERCEL_SETUP.md): Step-by-step deployment guide for Vercel & Neon PostgreSQL.
- [JOB_SOURCES.md](file:///c:/Users/gguli/OneDrive/Documents/GitHub/Personal-Job-Board/JOB_SOURCES.md): Supported ATS providers, API patterns, and adding new companies.
- [ARCHITECTURE.md](file:///c:/Users/gguli/OneDrive/Documents/GitHub/Personal-Job-Board/ARCHITECTURE.md): Full system architecture and data flow diagrams.