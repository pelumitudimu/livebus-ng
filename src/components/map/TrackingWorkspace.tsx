'use client';

import React, { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import {
  AlertTriangle,
  Clock,
  Filter,
  MapPin,
  Navigation,
  Radio,
  Search,
} from 'lucide-react';
import type {
  City,
  ServiceUpdate,
  Stop,
  TransitRoute,
  TransportGroup,
  VehiclePosition,
} from '@/lib/types';
import { DataSourceBadge, SeverityBadge } from '@/components/ui/Badges';
import { formatNgn, formatRelativeTime, cn } from '@/lib/utils';

const TransitMap = dynamic(() => import('@/components/map/TransitMap'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[480px] rounded-xl border border-slate-200 bg-slate-100 flex items-center justify-center text-sm text-slate-500">
      Loading OpenStreetMap corridor view…
    </div>
  ),
});

interface TrackingWorkspaceProps {
  category: TransportGroup;
  title: string;
  subtitle: string;
  city: City;
  routes: TransitRoute[];
  stops: Stop[];
  positions: VehiclePosition[];
  updates: ServiceUpdate[];
  modeTabs: { href: string; label: string; category: TransportGroup }[];
}

export function TrackingWorkspace({
  category,
  title,
  subtitle,
  city,
  routes,
  stops,
  positions,
  updates,
  modeTabs,
}: TrackingWorkspaceProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);
  const [modeFilter, setModeFilter] = useState<string>('all');

  const uniqueModeSlugs = useMemo(
    () => Array.from(new Set(routes.map((r) => r.modeSlug))),
    [routes]
  );

  const filteredRoutes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return routes.filter((r) => {
      if (modeFilter !== 'all' && r.modeSlug !== modeFilter) return false;
      if (!q) return true;
      return (
        r.name.toLowerCase().includes(q) ||
        r.code.toLowerCase().includes(q) ||
        r.originLabel.toLowerCase().includes(q) ||
        r.destinationLabel.toLowerCase().includes(q)
      );
    });
  }, [routes, searchQuery, modeFilter]);

  const stopMap = useMemo(() => new Map(stops.map((s) => [s.id, s])), [stops]);
  const selectedRoute = filteredRoutes.find((r) => r.id === selectedRouteId) ?? null;
  const relevantUpdates = updates.filter(
    (u) => !u.modeCategory || u.modeCategory === category || u.routeCode === 'ALL'
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header + Separate Tracking Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-[#0B1F3A] px-2.5 py-1 text-[11px] font-semibold text-white uppercase tracking-wider">
              {city.name}, Nigeria
            </span>
            <DataSourceBadge source={positions.length > 0 ? 'live_gps' : 'scheduled'} />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#0B1F3A]">{title}</h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl">{subtitle}</p>
        </div>

        <nav aria-label="Tracking categories" className="flex flex-wrap gap-1.5 bg-slate-100 p-1 rounded-xl">
          {modeTabs.map((tab) => (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap',
                tab.category === category
                  ? 'bg-white text-[#0B1F3A] shadow-sm'
                  : 'text-slate-600 hover:text-[#0B1F3A]'
              )}
            >
              {tab.label}
            </Link>
          ))}
        </nav>
      </div>

      {/* Honest Telemetry Status Banner */}
      <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3 text-sm">
          <Radio className={cn('w-4 h-4 mt-0.5 sm:mt-0 shrink-0', positions.length > 0 ? 'text-emerald-600' : 'text-slate-500')} />
          <p className="text-slate-700">
            {positions.length > 0 ? (
              <>
                <strong className="text-emerald-800">{positions.length} live GPS vehicles</strong> transmitting from authorised operator feeds.
              </>
            ) : (
              <>
                <strong className="text-[#0B1F3A]">0 live GPS feeds connected</strong> for this mode. Route geometry, stops, and schedule windows below are <strong>reference data</strong> — vehicle locations are never fabricated.
              </>
            )}
          </p>
        </div>
        <Link
          href="/operator/register"
          className="text-xs font-semibold text-[#EA580C] hover:text-[#C2410C] whitespace-nowrap"
        >
          Connect GPS API →
        </Link>
      </div>

      {/* Main Map + Corridor Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Sidebar Filters & Routes */}
        <aside className="lg:col-span-4 space-y-4 order-2 lg:order-1">
          <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                id={`search-${category}-routes`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search corridor, stop, or code…"
                className="w-full rounded-lg border border-slate-200 pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#EA580C]/40 focus:border-[#EA580C]"
              />
            </div>

            {uniqueModeSlugs.length > 1 && (
              <div className="flex items-center gap-1.5 flex-wrap">
                <Filter className="w-3.5 h-3.5 text-slate-400 mr-1" />
                <button
                  type="button"
                  onClick={() => setModeFilter('all')}
                  className={cn(
                    'px-2.5 py-1 rounded-md text-xs font-medium border transition-colors',
                    modeFilter === 'all'
                      ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  )}
                >
                  All
                </button>
                {uniqueModeSlugs.map((slug) => (
                  <button
                    key={slug}
                    type="button"
                    onClick={() => setModeFilter(slug)}
                    className={cn(
                      'px-2.5 py-1 rounded-md text-xs font-medium border capitalize transition-colors',
                      modeFilter === slug
                        ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    )}
                  >
                    {slug.replace('_', ' ')}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-3">
            {filteredRoutes.length === 0 ? (
              <div className="bg-white rounded-xl border border-slate-200 p-6 text-center text-sm text-slate-500">
                No corridors match your search filter.
              </div>
            ) : (
              filteredRoutes.map((route) => {
                const isSelected = selectedRouteId === route.id;
                return (
                  <button
                    key={route.id}
                    type="button"
                    id={`route-card-${route.code}`}
                    onClick={() => setSelectedRouteId(isSelected ? null : route.id)}
                    className={cn(
                      'w-full text-left bg-white rounded-xl border p-4 transition-all space-y-2.5',
                      isSelected
                        ? 'border-[#EA580C] ring-2 ring-[#EA580C]/15 shadow-sm'
                        : 'border-slate-200 hover:border-slate-300'
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className="font-mono text-xs font-bold px-2 py-0.5 rounded text-white"
                        style={{ backgroundColor: route.colorHex }}
                      >
                        {route.code}
                      </span>
                      <DataSourceBadge source={route.dataSource} compact />
                    </div>
                    <div>
                      <h2 className="text-sm font-bold text-[#0B1F3A]">{route.name}</h2>
                      <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                        <Navigation className="w-3 h-3" />
                        {route.directionLabel}
                      </p>
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-600 pt-1 border-t border-slate-100">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        ~{route.typicalDurationMin ?? '—'} min
                      </span>
                      <span className="font-semibold text-[#0B1F3A]">
                        {formatNgn(route.fareMinNgn)} – {formatNgn(route.fareMaxNgn)}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Map + Selected Corridor Details */}
        <section className="lg:col-span-8 space-y-4 order-1 lg:order-2">
          <TransitMap
            center={[city.centerLat, city.centerLng]}
            zoom={city.defaultZoom}
            routes={filteredRoutes}
            stops={stops}
            positions={positions}
            selectedRouteId={selectedRouteId}
            onSelectRoute={(id) => setSelectedRouteId(id)}
          />

          {/* Selected Corridor Stop Timeline */}
          {selectedRoute && (
            <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      className="font-mono text-xs font-bold px-2 py-0.5 rounded text-white"
                      style={{ backgroundColor: selectedRoute.colorHex }}
                    >
                      {selectedRoute.code}
                    </span>
                    <DataSourceBadge source={selectedRoute.fareSource} />
                  </div>
                  <h3 className="text-lg font-bold text-[#0B1F3A]">{selectedRoute.name}</h3>
                  <p className="text-xs text-slate-500">
                    Schedule window: {selectedRoute.schedule?.firstDeparture} – {selectedRoute.schedule?.lastDeparture} · Typical peak headway: ~{selectedRoute.schedule?.headwayPeakMin ?? '—'} min · Updated {formatRelativeTime(selectedRoute.fareUpdatedAt)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedRouteId(null)}
                  className="text-xs font-medium text-slate-500 hover:text-[#0B1F3A] underline"
                >
                  Show all corridors
                </button>
              </div>

              <ol className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                {selectedRoute.stops.map((rs, idx) => {
                  const stop = stopMap.get(rs.stopId);
                  if (!stop) return null;
                  return (
                    <li
                      key={rs.stopId}
                      className="flex items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-xs"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0B1F3A] text-white font-bold text-[10px]">
                          {idx + 1}
                        </span>
                        <div className="truncate">
                          <span className="font-semibold text-[#0B1F3A] block truncate">{stop.name}</span>
                          <span className="text-slate-500">{stop.area}</span>
                        </div>
                      </div>
                      <span className="font-mono text-slate-600 shrink-0">
                        +{rs.offsetMinutesFromStart ?? '—'}m
                      </span>
                    </li>
                  );
                })}
              </ol>

              <div className="flex flex-wrap gap-3 pt-2 border-t border-slate-100 text-xs">
                <Link
                  href={`/routes?origin=${selectedRoute.stops[0]?.stopId ?? ''}&destination=${selectedRoute.stops.at(-1)?.stopId ?? ''}`}
                  className="inline-flex items-center gap-1.5 font-semibold text-[#EA580C] hover:text-[#C2410C]"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  Plan journey on this corridor
                </Link>
                <Link
                  href="/report"
                  className="inline-flex items-center gap-1.5 font-semibold text-[#0B1F3A] hover:underline"
                >
                  Submit passenger report for this route
                </Link>
              </div>
            </div>
          )}

          {/* Service Disruptions & Updates */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#0B1F3A] flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-[#EA580C]" />
                Service Disruptions &amp; Notices
              </h3>
              <Link href="/updates" className="text-xs font-semibold text-[#EA580C] hover:underline">
                View all updates
              </Link>
            </div>
            <div className="space-y-2.5">
              {relevantUpdates.slice(0, 3).map((upd) => (
                <div
                  key={upd.id}
                  className="rounded-lg border border-slate-100 bg-slate-50 p-3 flex flex-col sm:flex-row sm:items-start justify-between gap-2"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <SeverityBadge severity={upd.severity} />
                      {upd.routeCode && (
                        <span className="font-mono text-[11px] font-semibold text-slate-600">
                          {upd.routeCode}
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-semibold text-[#0B1F3A]">{upd.title}</p>
                    <p className="text-xs text-slate-600">{upd.body}</p>
                  </div>
                  <span className="text-[11px] text-slate-400 whitespace-nowrap">
                    {formatRelativeTime(upd.startsAt)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
