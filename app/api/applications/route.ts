import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { Prisma } from '@prisma/client';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status');

    const applicationStatuses = ['Applied', 'Interview', 'Offer', 'Rejected'];
    const where: Prisma.JobWhereInput = {
      userState: { is: { status: { in: applicationStatuses } } },
    };

    if (status && applicationStatuses.includes(status)) {
      where.userState = { is: { status } };
    }

    const jobs = await prisma.job.findMany({
      where,
      include: {
        userState: true,
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });

    const formatted = jobs.map((job) => ({
      ...job,
      skills: parseSkills(job.skills),
    }));

    const stats = {
      total: formatted.length,
      applied: formatted.filter(j => j.userState?.status === 'Applied').length,
      interview: formatted.filter(j => j.userState?.status === 'Interview').length,
      offer: formatted.filter(j => j.userState?.status === 'Offer').length,
      rejected: formatted.filter(j => j.userState?.status === 'Rejected').length,
    };

    return NextResponse.json({ applications: formatted, stats });
  } catch (error) {
    console.error('Failed to fetch applications:', error);
    return NextResponse.json({ error: 'Failed to fetch applications' }, { status: 503 });
  }
}

function parseSkills(value: string): string[] {
  try {
    const parsed: unknown = JSON.parse(value || '[]');
    return Array.isArray(parsed) ? parsed.filter((skill): skill is string => typeof skill === 'string') : [];
  } catch {
    return [];
  }
}
