import type { Metadata } from 'next';
import { TrackingWorkspace } from '@/components/map/TrackingWorkspace';
import { catalog, getStore } from '@/lib/store';

export const metadata: Metadata = {
  title: 'Water Tracking',
  description: 'Track Lagos ferry terminals, lagoon crossings, and licensed passenger boat routes.',
};

const TABS = [
  { href: '/track/bus', label: 'Bus', category: 'bus' as const },
  { href: '/track/rail', label: 'Rail', category: 'rail' as const },
  { href: '/track/water', label: 'Water', category: 'water' as const },
  { href: '/track/other', label: 'Other', category: 'other' as const },
];

export default function WaterTrackingPage() {
  const store = getStore();
  const city = catalog.cities[0];
  return (
    <TrackingWorkspace
      category="water"
      title="Water & Ferry Tracking"
      subtitle="Monitor Lagos lagoon ferry routes, jetties, and licensed passenger boat connections with transparent schedule and disruption reporting."
      city={city}
      routes={catalog.routes.filter((r) => r.modeCategory === 'water')}
      stops={catalog.stops}
      positions={store.vehiclePositions.filter((p) => p.modeCategory === 'water')}
      updates={store.serviceUpdates}
      modeTabs={TABS}
    />
  );
}
