import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { LAST_SYNC_STATS } from '@/lib/jobs/ingestion';
import { WATCHLIST_COMPANIES } from '@/lib/jobs/providers/eceFeeds';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    let lastRuns = await prisma.refreshRun.findMany({
      take: 10,
      orderBy: { startedAt: 'desc' },
      include: {
        logs: {
          take: 50,
          orderBy: { timestamp: 'desc' }
        }
      }
    }).catch(() => []);

    let watchlist = await prisma.companyWatchlist.findMany({
      orderBy: { companyName: 'asc' }
    }).catch(() => []);

    if (watchlist.length === 0) {
      watchlist = WATCHLIST_COMPANIES as any[];
    }

    let lastSuccessful = lastRuns.find(r => r.status === 'SUCCESS')?.completedAt || LAST_SYNC_STATS.lastSuccessful;
    let lastAttempted = lastRuns[0]?.startedAt || LAST_SYNC_STATS.lastAttempted;
    let runs = lastRuns.length > 0 ? lastRuns : LAST_SYNC_STATS.runs;

    return NextResponse.json({
      lastSuccessful,
      lastAttempted,
      runs,
      watchlist,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to fetch sync status' }, { status: 500 });
  }
}
