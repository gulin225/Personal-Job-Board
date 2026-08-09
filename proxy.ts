import { NextRequest, NextResponse } from 'next/server';
import { hasValidSession, isAuthConfigured } from '@/lib/auth';

export async function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;

  if (pathname === '/login' || pathname === '/api/auth/session' || pathname === '/api/cron/refresh') {
    return NextResponse.next();
  }

  if (!isAuthConfigured() && process.env.NODE_ENV === 'production') {
    return pathname.startsWith('/api/')
      ? NextResponse.json({ error: 'ADMIN_SECRET is not configured' }, { status: 503 })
      : NextResponse.redirect(new URL('/login?configuration=missing', req.url));
  }

  if (await hasValidSession(req)) return NextResponse.next();

  if (pathname.startsWith('/api/')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const loginUrl = new URL('/login', req.url);
  loginUrl.searchParams.set('from', `${pathname}${search}`);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
