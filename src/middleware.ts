import { NextRequest, NextResponse } from 'next/server';

const COOKIE_NAME = 'livebus_builder_access';

export function middleware(req: NextRequest) {
  const { pathname, searchParams } = req.nextUrl;

  // Always allow static assets, Next internals, coming-soon, and builder-access API
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/images') ||
    pathname === '/favicon.ico' ||
    pathname === '/coming-soon' ||
    pathname.startsWith('/api/builder-access')
  ) {
    return NextResponse.next();
  }

  // Allow builder to unlock directly via ?builder=<key>
  const builderParam = searchParams.get('builder');
  const expectedKey = process.env.LIVEBUS_BUILDER_KEY || 'livebus-builder-2027';
  if (builderParam && builderParam === expectedKey) {
    const cleanUrl = req.nextUrl.clone();
    cleanUrl.searchParams.delete('builder');
    const res = NextResponse.redirect(cleanUrl);
    res.cookies.set(COOKIE_NAME, '1', {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    });
    return res;
  }

  // Allow full access if builder cookie is present
  if (req.cookies.get(COOKIE_NAME)?.value === '1') {
    return NextResponse.next();
  }

  // Otherwise redirect public visitors to /coming-soon
  const comingSoonUrl = req.nextUrl.clone();
  comingSoonUrl.pathname = '/coming-soon';
  comingSoonUrl.search = '';
  return NextResponse.redirect(comingSoonUrl);
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
