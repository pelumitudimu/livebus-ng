import type { Metadata } from 'next';
import { TrackingWorkspace } from '@/components/map/TrackingWorkspace';
import { catalog, getStore } from '@/lib/store';

export const metadata: Metadata = {
  title: 'Bus Tracking',
  description: 'Track Lagos BRT, City Bus, Danfo, Korope, and commercial minibus corridors on OpenStreetMap.',
};

const TABS = [
  { href: '/track/bus', label: 'Bus', category: 'bus' as const },
  { href: '/track/rail', label: 'Rail', category: 'rail' as const },
  { href: '/track/water', label: 'Water', category: 'water' as const },
  { href: '/track/other', label: 'Other', category: 'other' as const },
];

export default function BusTrackingPage() {
  const store = getStore();
  const city = catalog.cities[0];
  return (
    <TrackingWorkspace
      category="bus"
      title="Road & Bus Tracking"
      subtitle="Explore BRT, City Bus, Danfo, Korope, and commercial minibus corridors across Lagos. Live vehicle markers appear only from authorised GPS feeds."
      city={city}
      routes={catalog.routes.filter((r) => r.modeCategory === 'bus')}
      stops={catalog.stops}
      positions={store.vehiclePositions.filter((p) => p.modeCategory === 'bus')}
      updates={store.serviceUpdates}
      modeTabs={TABS}
    />
  );
}
