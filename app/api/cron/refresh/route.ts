import { NextRequest, NextResponse } from 'next/server';
import { runJobRefresh } from '@/lib/jobs/ingestion';
import { hasValidCronAuthorization, hasValidSession } from '@/lib/auth';

export const dynamic = 'force-dynamic';
export const maxDuration = 300;

export async function GET(req: NextRequest) {
  return handleRefresh(req);
}

export async function POST(req: NextRequest) {
  return handleRefresh(req);
}

async function handleRefresh(req: NextRequest) {
  const isCron = await hasValidCronAuthorization(req);
  const isManual = req.method === 'POST' && await hasValidSession(req);
  if (!isCron && !isManual) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const result = await runJobRefresh({ manual: isManual });
    return NextResponse.json(result, { status: result.success ? 200 : 502 });
  } catch (error) {
    console.error('Error during job refresh:', error);
    return NextResponse.json({ error: 'Failed to refresh jobs' }, { status: 500 });
  }
}
