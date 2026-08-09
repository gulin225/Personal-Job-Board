import { NextRequest, NextResponse } from 'next/server';
import { runJobRefresh } from '@/lib/jobs/ingestion';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization');
    const { searchParams } = new URL(req.url);
    const keyParam = searchParams.get('key');
    const secret = process.env.CRON_SECRET || process.env.ADMIN_SECRET || 'cron-secret-key-123';

    // Verify Vercel Cron or Secret Key authentication
    const isVercelCron = req.headers.get('user-agent')?.includes('vercel-cron');
    const isAuthorized = isVercelCron || authHeader === `Bearer ${secret}` || keyParam === secret;

    if (!isAuthorized && process.env.NODE_ENV === 'production') {
      return NextResponse.json({ error: 'Unauthorized cron request' }, { status: 401 });
    }

    const result = await runJobRefresh({ manual: !isVercelCron });
    return NextResponse.json(result);
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Refresh execution failed' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  return GET(req);
}
