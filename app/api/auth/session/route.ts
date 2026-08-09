import { NextRequest, NextResponse } from 'next/server';
import { createSessionToken, isAuthConfigured, SESSION_COOKIE, verifyAdminSecret } from '@/lib/auth';

export async function POST(req: NextRequest) {
  if (!isAuthConfigured()) {
    return NextResponse.json({ error: 'ADMIN_SECRET is not configured' }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const secret = typeof body === 'object' && body !== null && 'secret' in body
    ? String(body.secret)
    : '';

  if (secret.length > 1024) return NextResponse.json({ error: 'Invalid passphrase' }, { status: 400 });

  if (!(await verifyAdminSecret(secret))) {
    return NextResponse.json({ error: 'Invalid passphrase' }, { status: 401 });
  }

  const token = await createSessionToken();
  const response = NextResponse.json({ success: true });
  response.cookies.set(SESSION_COOKIE, token!, {
    httpOnly: true,
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
  });
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ success: true });
  response.cookies.set(SESSION_COOKIE, '', { httpOnly: true, sameSite: 'strict', path: '/', maxAge: 0 });
  return response;
}
