import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { catalog, getStore } from '@/lib/store';
import { passengerReportSchema } from '@/lib/validation';
import type { PassengerReport } from '@/lib/types';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get('category');
  const includeRemoved = searchParams.get('includeRemoved') === 'true';

  const store = getStore();
  const reports = store.reports
    .filter((r) => {
      if (!includeRemoved && r.verificationStatus === 'removed') return false;
      if (category && category !== 'all' && r.modeCategory !== category) return false;
      return true;
    })
    .map((r) => {
      const isExpired = new Date(r.expiresAt).getTime() < Date.now();
      return isExpired && r.verificationStatus === 'community_reported'
        ? { ...r, verificationStatus: 'stale' as const }
        : r;
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return NextResponse.json({ reports });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = passengerReportSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', issues: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const data = parsed.data;
    if (data.website) {
      // Honeypot hit
      return NextResponse.json({ ok: true }, { status: 201 });
    }

    const mode = catalog.modes.find((m) => m.id === data.modeId);
    if (!mode) {
      return NextResponse.json({ error: 'Invalid transport mode selected.' }, { status: 400 });
    }

    const store = getStore();
    const now = Date.now();
    const fifteenMinAgo = now - 15 * 60 * 1000;
    const duplicate = store.reports.find(
      (r) =>
        r.modeId === mode.id &&
        r.locationLabel.toLowerCase() === data.locationLabel.trim().toLowerCase() &&
        r.delayStatus === data.delayStatus &&
        new Date(r.createdAt).getTime() >= fifteenMinAgo &&
        r.verificationStatus !== 'removed'
    );

    if (duplicate) {
      duplicate.corroborationCount += 1;
      if (duplicate.corroborationCount >= 3 && duplicate.verificationStatus === 'community_reported') {
        duplicate.verificationStatus = 'corroborated';
      }
      return NextResponse.json(
        {
          report: duplicate,
          deduplicated: true,
          message: 'A matching report was recently submitted; your confirmation was added to it.',
        },
        { status: 200 }
      );
    }

    const newReport: PassengerReport = {
      id: `rep-${crypto.randomBytes(4).toString('hex')}`,
      cityId: data.cityId,
      modeId: mode.id,
      modeName: mode.name,
      modeCategory: mode.category,
      routeCode: data.routeCode?.trim() || undefined,
      locationLabel: data.locationLabel.trim(),
      vehicleAvailability: data.vehicleAvailability,
      queueLength: data.queueLength,
      reportedFareNgn: data.reportedFareNgn ?? null,
      delayStatus: data.delayStatus,
      disruptionFlag: data.disruptionFlag,
      details: data.details.trim(),
      verificationStatus: 'community_reported',
      corroborationCount: 0,
      reporterAlias: data.reporterAlias?.trim() || 'Anonymous commuter',
      createdAt: new Date(now).toISOString(),
      expiresAt: new Date(now + 4 * 60 * 60 * 1000).toISOString(),
    };

    store.reports.unshift(newReport);
    store.auditLogs.unshift({
      id: `aud-${crypto.randomBytes(4).toString('hex')}`,
      action: 'PASSENGER_REPORT_CREATED',
      entityType: 'passenger_report',
      entityId: newReport.id,
      note: `${newReport.modeName} report submitted for ${newReport.locationLabel}`,
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({ report: newReport }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }
}
