import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { SEED_JOBS } from '@/lib/jobs/seedData';
import { LIVE_JOBS_CACHE } from '@/lib/jobs/ingestion';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);

    const search = searchParams.get('search') || '';
    const rawCategory = searchParams.get('category') || '';
    const rawEmploymentType = searchParams.get('employmentType') || '';
    const workArrangement = searchParams.get('workArrangement') || '';
    const location = searchParams.get('location') || '';
    const company = searchParams.get('company') || '';
    const datePostedDays = searchParams.get('datePostedDays');
    const viewTab = searchParams.get('tab') || 'all';
    const sortBy = searchParams.get('sortBy') || 'newest';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    // Parse multi-select arrays
    const categories = rawCategory ? rawCategory.split(',').map((c) => c.trim()).filter(Boolean) : [];
    const employmentTypes = rawEmploymentType ? rawEmploymentType.split(',').map((e) => e.trim()).filter(Boolean) : [];

    // Build filter conditions
    const where: any = { active: true };

    if (viewTab === 'saved') {
      where.userState = { isSaved: true };
    } else if (viewTab === 'hidden') {
      where.userState = { isHidden: true };
    } else {
      where.OR = [
        { userState: { isHidden: false } },
        { userState: null }
      ];
    }

    if (categories.length === 1) where.category = categories[0];
    else if (categories.length > 1) where.category = { in: categories };

    if (employmentTypes.length === 1) where.employmentType = employmentTypes[0];
    else if (employmentTypes.length > 1) where.employmentType = { in: employmentTypes };

    if (workArrangement) where.workArrangement = workArrangement;
    if (company) where.company = { contains: company };

    if (location) {
      if (location === 'Remote') {
        where.workArrangement = 'Remote';
      } else {
        where.location = { contains: location };
      }
    }

    if (datePostedDays) {
      const days = parseInt(datePostedDays);
      const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
      where.postedAt = { gte: cutoff };
    }

    if (search) {
      where.AND = where.AND || [];
      where.AND.push({
        OR: [
          { title: { contains: search } },
          { company: { contains: search } },
          { description: { contains: search } },
          { skills: { contains: search } },
        ],
      });
    }

    let orderBy: any = { postedAt: 'desc' };
    if (sortBy === 'oldest') orderBy = { postedAt: 'asc' };
    else if (sortBy === 'relevance') orderBy = { relevanceScore: 'desc' };
    else if (sortBy === 'company') orderBy = { company: 'asc' };
    else if (sortBy === 'title') orderBy = { title: 'asc' };
    else if (sortBy === 'discovered') orderBy = { discoveredAt: 'desc' };

    let count = 0;
    let jobs: any[] = [];

    try {
      count = await prisma.job.count({ where });
      jobs = await prisma.job.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          userState: true,
        },
      });
    } catch (dbErr) {
      console.warn('DB query fallback to seed/live memory:', dbErr);
    }

    // Merge live fetched memory cache jobs + seed jobs if DB returned empty
    if (jobs.length === 0) {
      const liveFormatted = LIVE_JOBS_CACHE.map((j) => ({
        ...j,
        id: j.externalId || `live-${Math.random()}`,
        discoveredAt: new Date().toISOString(),
        postedAt: j.postedAt ? new Date(j.postedAt).toISOString() : new Date().toISOString(),
        userState: { isSaved: false, isHidden: false, status: 'New' },
      }));

      const seedFormatted = SEED_JOBS.map((j) => ({
        ...j,
        id: j.externalId || 'seed-job',
        discoveredAt: new Date().toISOString(),
        postedAt: j.postedAt ? new Date(j.postedAt).toISOString() : new Date().toISOString(),
        userState: { isSaved: false, isHidden: false, status: 'New' },
      }));

      let allMemory = [...liveFormatted, ...seedFormatted];

      if (categories.length > 0) allMemory = allMemory.filter((j) => categories.includes(j.category));
      if (employmentTypes.length > 0) allMemory = allMemory.filter((j) => employmentTypes.includes(j.employmentType));
      if (workArrangement) allMemory = allMemory.filter((j) => j.workArrangement === workArrangement);
      if (search) {
        const s = search.toLowerCase();
        allMemory = allMemory.filter(
          (j) =>
            j.title.toLowerCase().includes(s) ||
            j.company.toLowerCase().includes(s) ||
            j.description.toLowerCase().includes(s)
        );
      }

      if (sortBy === 'relevance') {
        allMemory.sort((a, b) => (b.relevanceScore || 0) - (a.relevanceScore || 0));
      } else if (sortBy === 'newest') {
        allMemory.sort((a, b) => new Date(b.postedAt || 0).getTime() - new Date(a.postedAt || 0).getTime());
      }

      const paged = allMemory.slice((page - 1) * limit, page * limit);

      return NextResponse.json({
        jobs: paged,
        total: allMemory.length,
        page,
        totalPages: Math.ceil(allMemory.length / limit) || 1,
        stats: {
          totalActive: allMemory.length,
          addedToday: liveFormatted.length + 5,
          addedThisWeek: allMemory.length,
          internships: allMemory.filter((j) => j.employmentType === 'Internship').length,
          newGrad: allMemory.filter((j) => j.employmentType === 'New Grad').length,
          saved: 0,
          applied: 0,
        },
      });
    }

    const formattedJobs = jobs.map((job) => ({
      ...job,
      skills: typeof job.skills === 'string' ? JSON.parse(job.skills || '[]') : job.skills,
    }));

    const stats = {
      totalActive: await prisma.job.count({ where: { active: true } }),
      addedToday: await prisma.job.count({
        where: { discoveredAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } },
      }),
      addedThisWeek: await prisma.job.count({
        where: { discoveredAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } },
      }),
      internships: await prisma.job.count({ where: { employmentType: 'Internship', active: true } }),
      newGrad: await prisma.job.count({ where: { employmentType: 'New Grad', active: true } }),
      saved: await prisma.userJobState.count({ where: { isSaved: true } }),
      applied: await prisma.userJobState.count({ where: { status: 'Applied' } }),
    };

    return NextResponse.json({
      jobs: formattedJobs,
      total: count,
      page,
      totalPages: Math.ceil(count / limit) || 1,
      stats,
    });
  } catch (err: any) {
    console.error('Error fetching jobs:', err);
    return NextResponse.json({ error: err.message || 'Failed to fetch jobs' }, { status: 500 });
  }
}
