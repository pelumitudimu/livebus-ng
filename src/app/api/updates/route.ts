import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getServerAuthContext } from '@/lib/auth';
import { getStore } from '@/lib/store';
import { serviceUpdateSchema } from '@/lib/validation';
import type { ServiceUpdate } from '@/lib/types';

export async function GET() {
  const store = getStore();
  return NextResponse.json({ updates: store.serviceUpdates });
}

export async function POST(req: NextRequest) {
  const auth = await getServerAuthContext();
  if (!auth.isAuthenticated) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }
  if (!auth.isOperator) {
    return NextResponse.json({ error: 'Operator or administrator role required.' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = serviceUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', issues: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const newUpdate: ServiceUpdate = {
      id: `upd-${crypto.randomBytes(4).toString('hex')}`,
      cityId: d.cityId,
      operatorName: d.operatorName.trim(),
      routeCode: d.routeCode?.trim() || undefined,
      modeCategory: d.modeCategory,
      title: d.title.trim(),
      body: d.body.trim(),
      severity: d.severity,
      verificationStatus: 'community_reported', // Elevated to operator_verified only after real Supabase auth verification
      startsAt: new Date().toISOString(),
    };

    const store = getStore();
    store.serviceUpdates.unshift(newUpdate);
    store.auditLogs.unshift({
      id: `aud-${crypto.randomBytes(4).toString('hex')}`,
      action: 'SERVICE_UPDATE_PUBLISHED',
      entityType: 'service_update',
      entityId: newUpdate.id,
      note: `${newUpdate.operatorName}: ${newUpdate.title}`,
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({ update: newUpdate }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }
}
