import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { LAST_SYNC_STATS } from '@/lib/jobs/ingestion';
import { WATCHLIST_COMPANIES } from '@/lib/jobs/providers/eceFeeds';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const lastRuns = await prisma.refreshRun.findMany({
      take: 10,
      orderBy: { startedAt: 'desc' },
      include: {
        logs: {
          take: 50,
          orderBy: { timestamp: 'desc' }
        }
      }
    });

    let watchlist = await prisma.companyWatchlist.findMany({
      orderBy: { companyName: 'asc' }
    });

    if (watchlist.length === 0) {
      watchlist = WATCHLIST_COMPANIES as any[];
    }

    const lastSuccessful = lastRuns.find(r => r.status === 'SUCCESS' || r.status === 'PARTIAL')?.completedAt || LAST_SYNC_STATS.lastSuccessful;
    const lastAttempted = lastRuns[0]?.startedAt || LAST_SYNC_STATS.lastAttempted;
    const runs = lastRuns.length > 0 ? lastRuns : LAST_SYNC_STATS.runs;

    return NextResponse.json({
      lastSuccessful,
      lastAttempted,
      runs,
      watchlist,
    });
  } catch (error) {
    console.error('Failed to fetch sync status:', error);
    return NextResponse.json({ error: 'Failed to fetch sync status' }, { status: 503 });
  }
}
