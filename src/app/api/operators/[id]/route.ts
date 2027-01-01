import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getServerAuthContext } from '@/lib/auth';
import { getStore } from '@/lib/store';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await getServerAuthContext();
  if (!auth.isAuthenticated) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }
  if (!auth.isAdmin) {
    return NextResponse.json({ error: 'Administrator role required.' }, { status: 403 });
  }

  const { id } = await context.params;
  const store = getStore();
  const operator = store.operators.find((o) => o.id === id);
  if (!operator) {
    return NextResponse.json({ error: 'Operator not found.' }, { status: 404 });
  }

  try {
    const body = await req.json();
    const status = body?.verificationStatus as string | undefined;
    if (!['pending', 'under_review', 'verified', 'rejected', 'suspended'].includes(status ?? '')) {
      return NextResponse.json({ error: 'Invalid verification status.' }, { status: 400 });
    }

    operator.verificationStatus = status as typeof operator.verificationStatus;
    if (status === 'verified' && typeof body?.gpsFeedEnabled === 'boolean') {
      operator.gpsFeedEnabled = body.gpsFeedEnabled;
    }

    store.auditLogs.unshift({
      id: `aud-${crypto.randomBytes(4).toString('hex')}`,
      action: 'OPERATOR_STATUS_CHANGED',
      entityType: 'operator',
      entityId: operator.id,
      note: `${operator.name} set to ${operator.verificationStatus}.`,
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({ operator });
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }
}
