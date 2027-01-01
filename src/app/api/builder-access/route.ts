import { NextRequest, NextResponse } from 'next/server';

const COOKIE_NAME = 'livebus_builder_access';

function getBuilderKey(): string {
  return process.env.LIVEBUS_BUILDER_KEY || 'livebus-builder-2027';
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const key = typeof body?.key === 'string' ? body.key.trim() : '';

    if (!key || key !== getBuilderKey()) {
      return NextResponse.json({ error: 'Invalid builder access key.' }, { status: 401 });
    }

    const res = NextResponse.json({ unlocked: true });
    res.cookies.set(COOKIE_NAME, '1', {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 30, // 30 days
    });
    return res;
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ unlocked: false });
  res.cookies.delete(COOKIE_NAME);
  return res;
}
