import type {
  JourneyLeg,
  JourneyOption,
  ServiceUpdate,
  Stop,
  TransitRoute,
  TransportGroup,
} from './types';

function estimateLegMinutes(route: TransitRoute, fromIdx: number, toIdx: number): number | null {
  const fromStop = route.stops[fromIdx];
  const toStop = route.stops[toIdx];
  if (
    fromStop?.offsetMinutesFromStart !== null &&
    toStop?.offsetMinutesFromStart !== null &&
    fromStop &&
    toStop
  ) {
    return Math.max(5, Math.abs(toStop.offsetMinutesFromStart - fromStop.offsetMinutesFromStart));
  }
  if (route.typicalDurationMin && route.stops.length > 1) {
    const fraction = Math.abs(toIdx - fromIdx) / (route.stops.length - 1);
    return Math.max(5, Math.round(route.typicalDurationMin * fraction));
  }
  return null;
}

function estimateLegFare(
  route: TransitRoute,
  fromIdx: number,
  toIdx: number
): { min: number; max: number } | null {
  const fromStop = route.stops[fromIdx];
  const toStop = route.stops[toIdx];
  if (
    fromStop?.fareFromOriginNgn !== null &&
    toStop?.fareFromOriginNgn !== null &&
    fromStop &&
    toStop
  ) {
    const diff = Math.abs(toStop.fareFromOriginNgn - fromStop.fareFromOriginNgn);
    if (diff > 0) {
      return { min: Math.max(100, Math.round(diff * 0.9)), max: Math.round(diff * 1.1) };
    }
  }
  if (route.fareMinNgn !== null && route.fareMaxNgn !== null) {
    return { min: route.fareMinNgn, max: route.fareMaxNgn };
  }
  return null;
}

function buildLeg(
  route: TransitRoute,
  fromStop: Stop,
  toStop: Stop,
  fromIdx: number,
  toIdx: number,
  updates: ServiceUpdate[]
): JourneyLeg {
  return {
    route,
    fromStop,
    toStop,
    estimatedMinutes: estimateLegMinutes(route, fromIdx, toIdx),
    fareEstimateNgn: estimateLegFare(route, fromIdx, toIdx),
    fareSource: route.fareSource,
    disruptions: updates.filter(
      (u) =>
        (u.routeCode === route.code || u.routeCode === 'ALL') &&
        ['minor_delay', 'major_delay', 'disruption'].includes(u.severity)
    ),
  };
}

/**
 * Multimodal route planner supporting direct trips and 1-transfer interchange trips
 * (e.g., Ferry -> Rail, Bus -> Rail, Rail -> Keke Feeder) using only catalog stops.
 */
export function planJourneys(params: {
  originId: string;
  destinationId: string;
  preferredMode?: TransportGroup | 'all';
  routes: TransitRoute[];
  stops: Stop[];
  updates: ServiceUpdate[];
}): JourneyOption[] {
  const { originId, destinationId, preferredMode = 'all', routes, stops, updates } = params;
  if (!originId || !destinationId || originId === destinationId) return [];

  const stopMap = new Map(stops.map((s) => [s.id, s]));
  const originStop = stopMap.get(originId);
  const destStop = stopMap.get(destinationId);
  if (!originStop || !destStop) return [];

  const eligibleRoutes =
    preferredMode === 'all'
      ? routes
      : routes.filter((r) => r.modeCategory === preferredMode);

  const results: JourneyOption[] = [];

  // 1. Direct connections on eligible routes
  for (const route of eligibleRoutes) {
    const fromIdx = route.stops.findIndex((rs) => rs.stopId === originId);
    const toIdx = route.stops.findIndex((rs) => rs.stopId === destinationId);
    if (fromIdx !== -1 && toIdx !== -1 && fromIdx !== toIdx) {
      const leg = buildLeg(route, originStop, destStop, fromIdx, toIdx, updates);
      results.push({
        id: `direct-${route.id}-${originId}-${destinationId}`,
        type: 'direct',
        legs: [leg],
        totalEstimatedMinutes: leg.estimatedMinutes,
        totalFareNgn: leg.fareEstimateNgn,
        dataConfidence: route.dataSource === 'scheduled' ? 'scheduled' : 'estimated',
      });
    }
  }

  // 2. Single-interchange multimodal transfers (always consider full network for realistic interchanges)
  const seenPairs = new Set<string>();
  for (const r1 of routes) {
    const oIdx = r1.stops.findIndex((rs) => rs.stopId === originId);
    if (oIdx === -1) continue;

    for (const r1Stop of r1.stops) {
      if (r1Stop.stopId === originId || r1Stop.stopId === destinationId) continue;
      const midStop = stopMap.get(r1Stop.stopId);
      if (!midStop) continue;

      for (const r2 of routes) {
        if (r1.id === r2.id) continue;
        if (
          preferredMode !== 'all' &&
          r1.modeCategory !== preferredMode &&
          r2.modeCategory !== preferredMode
        ) {
          continue;
        }
        const m1Idx = r1.stops.findIndex((rs) => rs.stopId === midStop.id);
        const m2Idx = r2.stops.findIndex((rs) => rs.stopId === midStop.id);
        const dIdx = r2.stops.findIndex((rs) => rs.stopId === destinationId);
        if (m2Idx === -1 || dIdx === -1 || m2Idx === dIdx) continue;

        const key = `${r1.id}:${midStop.id}:${r2.id}`;
        if (seenPairs.has(key)) continue;
        seenPairs.add(key);

        const leg1 = buildLeg(r1, originStop, midStop, oIdx, m1Idx, updates);
        const leg2 = buildLeg(r2, midStop, destStop, m2Idx, dIdx, updates);
        const transferBufferMin = 10;

        const totalMinutes =
          leg1.estimatedMinutes !== null && leg2.estimatedMinutes !== null
            ? leg1.estimatedMinutes + leg2.estimatedMinutes + transferBufferMin
            : null;

        const totalFare =
          leg1.fareEstimateNgn && leg2.fareEstimateNgn
            ? {
                min: leg1.fareEstimateNgn.min + leg2.fareEstimateNgn.min,
                max: leg1.fareEstimateNgn.max + leg2.fareEstimateNgn.max,
              }
            : null;

        results.push({
          id: `transfer-${key}`,
          type: 'transfer',
          legs: [leg1, leg2],
          interchangeStop: midStop,
          walkingNote: `Transfer at ${midStop.name}. Allow ~${transferBufferMin} min for walking and boarding.`,
          totalEstimatedMinutes: totalMinutes,
          totalFareNgn: totalFare,
          dataConfidence: 'estimated',
        });
      }
    }
  }

  return results
    .sort((a, b) => {
      if (a.type !== b.type) return a.type === 'direct' ? -1 : 1;
      return (a.totalEstimatedMinutes ?? 999) - (b.totalEstimatedMinutes ?? 999);
    })
    .slice(0, 6);
}
