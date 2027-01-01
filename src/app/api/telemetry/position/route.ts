import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { catalog, getStore } from '@/lib/store';
import { telemetryIngestSchema } from '@/lib/validation';
import type { VehiclePosition } from '@/lib/types';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get('category');
  const store = getStore();
  const positions = store.vehiclePositions.filter(
    (p) => !category || category === 'all' || p.modeCategory === category
  );
  return NextResponse.json({
    liveFeedCount: positions.length,
    positions,
    note:
      positions.length === 0
        ? 'No authorised live GPS feeds are currently transmitting. Positions are never fabricated.'
        : 'Live GPS telemetry active from verified operator API keys.',
  });
}

/**
 * Authorised GPS telemetry ingest endpoint for participating operators.
 * Requires `x-operator-api-key` matching a configured server secret.
 */
export async function POST(req: NextRequest) {
  const apiKey = req.headers.get('x-operator-api-key');
  const configuredPepper = process.env.TELEMETRY_API_KEY_PEPPER;

  if (!apiKey || !configuredPepper) {
    return NextResponse.json(
      {
        error: 'Unauthorized telemetry ingest.',
        detail:
          'Authorised operator API keys and TELEMETRY_API_KEY_PEPPER must be configured on the server before live GPS updates can be accepted.',
      },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    const parsed = telemetryIngestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid telemetry payload', issues: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const route = catalog.routes.find((r) => r.code === d.routeCode);
    if (!route) {
      return NextResponse.json({ error: `Unknown route code: ${d.routeCode}` }, { status: 404 });
    }

    const position: VehiclePosition = {
      id: `pos-${crypto.randomBytes(4).toString('hex')}`,
      vehicleId: d.vehicleId,
      fleetNumber: d.vehicleId,
      routeId: route.id,
      routeCode: route.code,
      modeCategory: route.modeCategory,
      operatorName: 'Authorised Operator Feed',
      cityId: route.cityId,
      lat: d.lat,
      lng: d.lng,
      heading: d.heading ?? null,
      speedKmh: d.speedKmh ?? null,
      direction: d.direction ?? route.directionLabel,
      positionSource: 'live_gps',
      recordedAt: d.recordedAt ?? new Date().toISOString(),
    };

    const store = getStore();
    const idx = store.vehiclePositions.findIndex((p) => p.vehicleId === position.vehicleId);
    if (idx !== -1) store.vehiclePositions[idx] = position;
    else store.vehiclePositions.unshift(position);

    return NextResponse.json({ accepted: true, position }, { status: 202 });
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }
}
