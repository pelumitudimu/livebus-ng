import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getServerAuthContext } from '@/lib/auth';
import { getStore } from '@/lib/store';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const store = getStore();
  const report = store.reports.find((r) => r.id === id);
  if (!report) {
    return NextResponse.json({ error: 'Report not found.' }, { status: 404 });
  }

  try {
    const body = await req.json();
    const action = body?.action as string | undefined;

    if (action === 'corroborate') {
      report.corroborationCount += 1;
      if (report.corroborationCount >= 3 && report.verificationStatus === 'community_reported') {
        report.verificationStatus = 'corroborated';
      }
    } else if (action === 'verify' || action === 'mark_stale' || action === 'remove') {
      const auth = await getServerAuthContext();
      if (!auth.isAuthenticated) {
        return NextResponse.json({ error: 'Authentication required for moderation.' }, { status: 401 });
      }
      if (!auth.isAdmin && auth.role !== 'moderator') {
        return NextResponse.json({ error: 'Moderator or administrator role required.' }, { status: 403 });
      }
      if (action === 'verify') report.verificationStatus = 'operator_verified';
      else if (action === 'mark_stale') report.verificationStatus = 'stale';
      else report.verificationStatus = 'removed';
    } else {
      return NextResponse.json({ error: 'Invalid moderation action.' }, { status: 400 });
    }

    store.auditLogs.unshift({
      id: `aud-${crypto.randomBytes(4).toString('hex')}`,
      action: `REPORT_${action.toUpperCase()}`,
      entityType: 'passenger_report',
      entityId: report.id,
      note: `Report status updated to ${report.verificationStatus}`,
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({ report });
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }
}
