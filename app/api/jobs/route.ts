import { NextRequest, NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { CATEGORIES } from '@/lib/jobs/relevance';
import { EMPLOYMENT_TYPES, isOneOf, WORK_ARRANGEMENTS } from '@/lib/jobs/validation';
import { acceptedExperienceLabels, EARLY_CAREER_EMPLOYMENT_TYPES, SENIOR_EXP_LABELS, SENIOR_TITLE_TERMS } from '@/lib/jobs/experience';

export const dynamic = 'force-dynamic';

const SORTS: Record<string, Prisma.JobOrderByWithRelationInput | Prisma.JobOrderByWithRelationInput[]> = {
  newest: [{ postedAt: { sort: 'desc', nulls: 'last' } }, { discoveredAt: 'desc' }],
  oldest: [{ postedAt: { sort: 'asc', nulls: 'last' } }, { discoveredAt: 'asc' }],
  relevance: { relevanceScore: 'desc' },
  company: { company: 'asc' },
  title: { title: 'asc' },
  location: { location: 'asc' },
  discovered: { discoveredAt: 'desc' },
};

function parseSkills(value: string): string[] {
  try {
    const parsed: unknown = JSON.parse(value || '[]');
    return Array.isArray(parsed) ? parsed.filter((skill): skill is string => typeof skill === 'string') : [];
  } catch {
    return [];
  }
}

export async function GET(req: NextRequest) {
  try {
    const params = req.nextUrl.searchParams;
    const search = (params.get('search') || '').trim().slice(0, 200);
    const categories = (params.get('category') || '').split(',').map((value) => value.trim()).filter((value) => isOneOf(value, CATEGORIES));
    const employmentTypes = (params.get('employmentType') || '').split(',').map((value) => value.trim()).filter((value) => isOneOf(value, EMPLOYMENT_TYPES));
    const rawArrangement = params.get('workArrangement') || '';
    const workArrangement = isOneOf(rawArrangement, WORK_ARRANGEMENTS) ? rawArrangement : '';
    const location = (params.get('location') || '').trim().slice(0, 100);
    const company = (params.get('company') || '').trim().slice(0, 100);
    const tab = ['all', 'saved', 'hidden'].includes(params.get('tab') || '') ? params.get('tab')! : 'all';
    const sortBy = params.get('sortBy') || 'newest';
    const parsedPage = Number.parseInt(params.get('page') || '1', 10);
    const parsedLimit = Number.parseInt(params.get('limit') || '20', 10);
    const page = Number.isFinite(parsedPage) ? Math.max(1, parsedPage) : 1;
    const limit = Number.isFinite(parsedLimit) ? Math.min(100, Math.max(1, parsedLimit)) : 20;

    const and: Prisma.JobWhereInput[] = [];
    const where: Prisma.JobWhereInput = { active: true, isSeed: false, AND: and };

    if (tab === 'saved') where.userState = { is: { isSaved: true } };
    else if (tab === 'hidden') where.userState = { is: { isHidden: true } };
    else and.push({ OR: [{ userState: { is: { isHidden: false } } }, { userState: { is: null } }] });

    if (categories.length) where.category = { in: categories };
    if (employmentTypes.length) where.employmentType = { in: employmentTypes };
    if (workArrangement) where.workArrangement = workArrangement;
    if (company) where.company = { contains: company, mode: 'insensitive' };
    if (location === 'Remote') where.workArrangement = 'Remote';
    else if (location) where.location = { contains: location, mode: 'insensitive' };

    const dateDays = Number.parseInt(params.get('datePostedDays') || '', 10);
    if ([1, 3, 7, 14, 30].includes(dateDays)) {
      const cutoff = new Date(Date.now() - dateDays * 86_400_000);
      and.push({ OR: [
        { postedAt: { gte: cutoff } },
        { postedAt: null, discoveredAt: { gte: cutoff } },
      ] });
    }

    if (search) {
      and.push({ OR: [
        { title: { contains: search, mode: 'insensitive' } },
        { company: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { skills: { contains: search, mode: 'insensitive' } },
      ] });
    }

    const maxExpParam = params.get('maxExperience') || '';
    const includeSenior = maxExpParam === 'all' || maxExpParam === 'any';

    // Unless 'all' or 'any' experience is explicitly selected, always filter out senior titles & 5+ year experience requirements
    if (!includeSenior) {
      and.push({
        NOT: {
          OR: SENIOR_TITLE_TERMS.map((term) => ({
            title: { contains: term, mode: 'insensitive' },
          })),
        },
      });
      and.push({
        NOT: {
          expYears: { in: [...SENIOR_EXP_LABELS] },
        },
      });

      const maximumExperience = Number.parseInt(maxExpParam, 10);
      if ([0, 2, 3, 4].includes(maximumExperience)) {
        const accepted = acceptedExperienceLabels(maximumExperience);
        and.push({
          OR: [
            { expYears: { in: accepted } },
            {
              AND: [
                { employmentType: { in: [...EARLY_CAREER_EMPLOYMENT_TYPES] } },
                { OR: [{ expYears: null }, { expYears: { in: accepted } }] },
              ],
            },
          ],
        });
      }
    }

    const [count, jobs] = await prisma.$transaction([
      prisma.job.count({ where }),
      prisma.job.findMany({
        where,
        orderBy: SORTS[sortBy] || SORTS.newest,
        skip: (page - 1) * limit,
        take: limit,
        include: { userState: true },
      }),
    ]);

    const today = new Date(Date.now() - 86_400_000);
    const week = new Date(Date.now() - 7 * 86_400_000);
    const [totalActive, addedToday, addedThisWeek, internships, newGrad, saved, applied] = await prisma.$transaction([
      prisma.job.count({ where: { active: true, isSeed: false } }),
      prisma.job.count({ where: { active: true, isSeed: false, discoveredAt: { gte: today } } }),
      prisma.job.count({ where: { active: true, isSeed: false, discoveredAt: { gte: week } } }),
      prisma.job.count({ where: { active: true, isSeed: false, employmentType: 'Internship' } }),
      prisma.job.count({ where: { active: true, isSeed: false, employmentType: 'New Grad' } }),
      prisma.userJobState.count({ where: { isSaved: true } }),
      prisma.userJobState.count({ where: { status: 'Applied' } }),
    ]);

    return NextResponse.json({
      jobs: jobs.map((job) => ({ ...job, skills: parseSkills(job.skills) })),
      total: count,
      page,
      totalPages: Math.max(1, Math.ceil(count / limit)),
      stats: { totalActive, addedToday, addedThisWeek, internships, newGrad, saved, applied },
    });
  } catch (error) {
    console.error('Error fetching jobs:', error);
    return NextResponse.json({ error: 'Failed to fetch jobs' }, { status: 503 });
  }
}
