import { NextRequest, NextResponse } from 'next/server';
import { runJobRefresh } from '@/lib/jobs/ingestion';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  return handleRefresh(req);
}

export async function POST(req: NextRequest) {
  return handleRefresh(req);
}

async function handleRefresh(req: NextRequest) {
  try {
    const result = await runJobRefresh({ manual: true });
    return NextResponse.json(result);
  } catch (err: any) {
    console.error('Error during job refresh:', err);
    return NextResponse.json({ error: err.message || 'Failed to refresh jobs' }, { status: 500 });
  }
}
