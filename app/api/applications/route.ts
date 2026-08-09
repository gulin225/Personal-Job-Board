import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status');

    const where: any = {
      userState: {
        status: { in: ['Applied', 'Interview', 'Offer', 'Rejected'] }
      }
    };

    if (status && status !== 'All') {
      where.userState = { status };
    }

    const jobs = await prisma.job.findMany({
      where,
      include: {
        userState: true,
      },
      orderBy: {
        updatedAt: 'desc',
      },
    }).catch(() => []);

    const formatted = jobs.map((job) => ({
      ...job,
      skills: typeof job.skills === 'string' ? JSON.parse(job.skills || '[]') : job.skills,
    }));

    const stats = {
      total: formatted.length,
      applied: formatted.filter(j => j.userState?.status === 'Applied').length,
      interview: formatted.filter(j => j.userState?.status === 'Interview').length,
      offer: formatted.filter(j => j.userState?.status === 'Offer').length,
      rejected: formatted.filter(j => j.userState?.status === 'Rejected').length,
    };

    return NextResponse.json({ applications: formatted, stats });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to fetch applications' }, { status: 500 });
  }
}
