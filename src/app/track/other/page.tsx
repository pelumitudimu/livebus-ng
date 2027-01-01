import type { Metadata } from 'next';
import { TrackingWorkspace } from '@/components/map/TrackingWorkspace';
import { catalog, getStore } from '@/lib/store';

export const metadata: Metadata = {
  title: 'Other Transport Tracking',
  description: 'Explore Keke Napep zones, last-mile feeder shuttles, and emerging public transit modes.',
};

const TABS = [
  { href: '/track/bus', label: 'Bus', category: 'bus' as const },
  { href: '/track/rail', label: 'Rail', category: 'rail' as const },
  { href: '/track/water', label: 'Water', category: 'water' as const },
  { href: '/track/other', label: 'Other', category: 'other' as const },
];

export default function OtherTrackingPage() {
  const store = getStore();
  const city = catalog.cities[0];
  return (
    <TrackingWorkspace
      category="other"
      title="Other & Last-Mile Transport"
      subtitle="Discover Keke Napep loops, estate feeder shuttles, and emerging transport categories added without rebuilding LiveBus NG."
      city={city}
      routes={catalog.routes.filter((r) => r.modeCategory === 'other')}
      stops={catalog.stops}
      positions={store.vehiclePositions.filter((p) => p.modeCategory === 'other')}
      updates={store.serviceUpdates}
      modeTabs={TABS}
    />
  );
}
