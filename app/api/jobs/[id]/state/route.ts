import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { isOneOf, parseSafeDate, WORKFLOW_STATUSES } from '@/lib/jobs/validation';

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const jobId = (await params).id;
    if (!/^[0-9a-f-]{36}$/i.test(jobId)) {
      return NextResponse.json({ error: 'Invalid job id' }, { status: 400 });
    }
    const body = await req.json();
    const { isSaved, isHidden, status, notes, appliedAt, interviewAt, followUpAt } = body;
    if (status !== undefined && (typeof status !== 'string' || !isOneOf(status, WORKFLOW_STATUSES))) {
      return NextResponse.json({ error: 'Invalid workflow status' }, { status: 400 });
    }
    if (notes !== undefined && (typeof notes !== 'string' || notes.length > 10_000)) {
      return NextResponse.json({ error: 'Notes must be at most 10,000 characters' }, { status: 400 });
    }
    for (const [name, value] of Object.entries({ appliedAt, interviewAt, followUpAt })) {
      if (value !== undefined && value !== null && value !== '' && !parseSafeDate(value)) {
        return NextResponse.json({ error: `Invalid ${name}` }, { status: 400 });
      }
    }

    const [jobExists, existingState] = await Promise.all([
      prisma.job.findUnique({ where: { id: jobId }, select: { id: true } }),
      prisma.userJobState.findUnique({ where: { jobId }, select: { appliedAt: true } }),
    ]);
    if (!jobExists) return NextResponse.json({ error: 'Job not found' }, { status: 404 });
    const normalizedAppliedAt = appliedAt !== undefined
      ? parseSafeDate(appliedAt) || null
      : status === 'Applied' && !existingState?.appliedAt
        ? new Date()
        : undefined;

    const updatedState = await prisma.userJobState.upsert({
      where: { jobId },
      update: {
        ...(typeof isSaved === 'boolean' && { isSaved }),
        ...(typeof isHidden === 'boolean' && { isHidden }),
        ...(status && { status }),
        ...(notes !== undefined && { notes }),
        ...(normalizedAppliedAt !== undefined && { appliedAt: normalizedAppliedAt }),
        ...(interviewAt !== undefined && { interviewAt: parseSafeDate(interviewAt) || null }),
        ...(followUpAt !== undefined && { followUpAt: parseSafeDate(followUpAt) || null }),
      },
      create: {
        jobId,
        isSaved: isSaved ?? false,
        isHidden: isHidden ?? false,
        status: status || 'New',
        notes: notes || null,
        appliedAt: normalizedAppliedAt || null,
        interviewAt: parseSafeDate(interviewAt) || null,
        followUpAt: parseSafeDate(followUpAt) || null,
      },
    });

    return NextResponse.json({ success: true, state: updatedState });
  } catch (error) {
    console.error('Failed to update job state:', error);
    return NextResponse.json({ error: 'Failed to update job state' }, { status: 500 });
  }
}
