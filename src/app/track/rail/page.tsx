import type { Metadata } from 'next';
import { TrackingWorkspace } from '@/components/map/TrackingWorkspace';
import { catalog, getStore } from '@/lib/store';

export const metadata: Metadata = {
  title: 'Rail Tracking',
  description: 'Monitor Lagos Blue Line and Red Line rail corridors, stations, schedules, and service updates.',
};

const TABS = [
  { href: '/track/bus', label: 'Bus', category: 'bus' as const },
  { href: '/track/rail', label: 'Rail', category: 'rail' as const },
  { href: '/track/water', label: 'Water', category: 'water' as const },
  { href: '/track/other', label: 'Other', category: 'other' as const },
];

export default function RailTrackingPage() {
  const store = getStore();
  const city = catalog.cities[0];
  return (
    <TrackingWorkspace
      category="rail"
      title="Rail Tracking"
      subtitle="View Lagos Blue Line (Marina–Mile 2) and Lagos Red Line (Agbado–Oyingbo) stations, reference headways, and service advisories."
      city={city}
      routes={catalog.routes.filter((r) => r.modeCategory === 'rail')}
      stops={catalog.stops}
      positions={store.vehiclePositions.filter((p) => p.modeCategory === 'rail')}
      updates={store.serviceUpdates}
      modeTabs={TABS}
    />
  );
}
