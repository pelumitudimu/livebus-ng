import { NextRequest, NextResponse } from 'next/server';
import { catalog, getStore } from '@/lib/store';
import { planJourneys } from '@/lib/routing';
import type { TransportGroup } from '@/lib/types';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const originId = searchParams.get('origin') ?? '';
  const destinationId = searchParams.get('destination') ?? '';
  const modeParam = (searchParams.get('mode') ?? 'all') as TransportGroup | 'all';

  if (!originId || !destinationId) {
    return NextResponse.json(
      { error: 'Please select both a starting stop and a destination stop.' },
      { status: 400 }
    );
  }
  if (originId === destinationId) {
    return NextResponse.json(
      { error: 'Starting stop and destination stop must be different.' },
      { status: 400 }
    );
  }

  const store = getStore();
  const options = planJourneys({
    originId,
    destinationId,
    preferredMode: modeParam,
    routes: catalog.routes,
    stops: catalog.stops,
    updates: store.serviceUpdates,
  });

  return NextResponse.json({
    originId,
    destinationId,
    preferredMode: modeParam,
    options,
    disclaimer:
      'Durations and fares shown are indicative reference estimates (not live GPS ETAs). Verify fares and departures before boarding.',
  });
}
