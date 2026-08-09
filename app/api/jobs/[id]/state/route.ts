import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const jobId = params.id;
    const body = await req.json();
    const { isSaved, isHidden, status, notes, appliedAt, interviewAt, followUpAt } = body;

    const existingState = await prisma.userJobState.findUnique({
      where: { jobId },
    });

    const updatedState = await prisma.userJobState.upsert({
      where: { jobId },
      update: {
        ...(typeof isSaved === 'boolean' && { isSaved }),
        ...(typeof isHidden === 'boolean' && { isHidden }),
        ...(status && { status }),
        ...(notes !== undefined && { notes }),
        ...(appliedAt !== undefined && { appliedAt: appliedAt ? new Date(appliedAt) : null }),
        ...(interviewAt !== undefined && { interviewAt: interviewAt ? new Date(interviewAt) : null }),
        ...(followUpAt !== undefined && { followUpAt: followUpAt ? new Date(followUpAt) : null }),
      },
      create: {
        jobId,
        isSaved: isSaved ?? false,
        isHidden: isHidden ?? false,
        status: status || 'New',
        notes: notes || null,
        appliedAt: appliedAt ? new Date(appliedAt) : null,
      },
    });

    return NextResponse.json({ success: true, state: updatedState });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to update job state' }, { status: 500 });
  }
}
