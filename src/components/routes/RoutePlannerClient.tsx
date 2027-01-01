'use client';

import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  Clock,
  Footprints,
  MapPin,
  Navigation,
  Repeat,
  Search,
} from 'lucide-react';
import type { JourneyOption, Stop, TransportGroup } from '@/lib/types';
import { DataSourceBadge } from '@/components/ui/Badges';
import { formatNgn, formatRelativeTime } from '@/lib/utils';

export function RoutePlannerClient({ stops }: { stops: Stop[] }) {
  const searchParams = useSearchParams();
  const [origin, setOrigin] = useState(
    searchParams.get('origin') || stops.find((s) => s.code === 'IKF')?.id || stops[0]?.id || ''
  );
  const [destination, setDestination] = useState(
    searchParams.get('destination') || stops.find((s) => s.code === 'ML2')?.id || stops[1]?.id || ''
  );
  const [mode, setMode] = useState<TransportGroup | 'all'>(
    (searchParams.get('mode') as TransportGroup | 'all') || 'all'
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [options, setOptions] = useState<JourneyOption[] | null>(null);
  const [disclaimer, setDisclaimer] = useState<string | null>(null);

  async function runSearch(o = origin, d = destination, m = mode) {
    if (!o || !d) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/planner?origin=${encodeURIComponent(o)}&destination=${encodeURIComponent(d)}&mode=${encodeURIComponent(m)}`
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not compute route options.');
        setOptions([]);
      } else {
        setOptions(data.options ?? []);
        setDisclaimer(data.disclaimer ?? null);
      }
    } catch {
      setError('Network error while checking route connections.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!origin || !destination || origin === destination) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(
          `/api/planner?origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}&mode=${encodeURIComponent(mode)}`
        );
        const data = await res.json();
        if (cancelled) return;
        if (!res.ok) {
          setError(data.error || 'Could not compute route options.');
          setOptions([]);
        } else {
          setOptions(data.options ?? []);
          setDisclaimer(data.disclaimer ?? null);
        }
      } catch {
        if (!cancelled) setError('Network error while checking route connections.');
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleSwap() {
    const prevO = origin;
    setOrigin(destination);
    setDestination(prevO);
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          runSearch();
        }}
        className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <label className="md:col-span-4 block">
            <span className="block text-xs font-semibold text-slate-600 mb-1">Starting Location</span>
            <div className="relative">
              <MapPin className="w-4 h-4 text-[#0B1F3A] absolute left-3 top-1/2 -translate-y-1/2" />
              <select
                id="planner-origin"
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 py-2.5 text-sm font-medium text-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#EA580C]/40"
              >
                {stops.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} — {s.area}
                  </option>
                ))}
              </select>
            </div>
          </label>

          <div className="md:col-span-1 flex justify-center">
            <button
              type="button"
              onClick={handleSwap}
              title="Swap origin and destination"
              className="p-2.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-[#0B1F3A]"
            >
              <Repeat className="w-4 h-4" />
            </button>
          </div>

          <label className="md:col-span-4 block">
            <span className="block text-xs font-semibold text-slate-600 mb-1">Destination</span>
            <div className="relative">
              <Navigation className="w-4 h-4 text-[#EA580C] absolute left-3 top-1/2 -translate-y-1/2" />
              <select
                id="planner-destination"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 py-2.5 text-sm font-medium text-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#EA580C]/40"
              >
                {stops.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} — {s.area}
                  </option>
                ))}
              </select>
            </div>
          </label>

          <label className="md:col-span-3 block">
            <span className="block text-xs font-semibold text-slate-600 mb-1">Preferred Mode</span>
            <select
              id="planner-mode"
              value={mode}
              onChange={(e) => setMode(e.target.value as TransportGroup | 'all')}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#EA580C]/40"
            >
              <option value="all">All Modes (Multimodal)</option>
              <option value="bus">Bus / BRT / Danfo</option>
              <option value="rail">Rail (Blue &amp; Red Lines)</option>
              <option value="water">Ferry / Water</option>
              <option value="other">Keke / Feeder</option>
            </select>
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap gap-2 text-xs text-slate-500">
            <span>Quick examples:</span>
            <button
              type="button"
              onClick={() => {
                const o = 'st-ikorodu-f';
                const d = 'st-mile2';
                setOrigin(o);
                setDestination(d);
                setMode('all');
                runSearch(o, d, 'all');
              }}
              className="text-[#EA580C] font-semibold hover:underline"
            >
              Ikorodu Ferry → Mile 2 (Ferry + Blue Line)
            </button>
            <span>·</span>
            <button
              type="button"
              onClick={() => {
                const o = 'st-ikorodu';
                const d = 'st-tbs';
                setOrigin(o);
                setDestination(d);
                setMode('all');
                runSearch(o, d, 'all');
              }}
              className="text-[#0B1F3A] font-semibold hover:underline"
            >
              Ikorodu → TBS
            </button>
          </div>

          <button
            type="submit"
            id="planner-submit"
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg bg-[#EA580C] hover:bg-[#C2410C] disabled:opacity-60 text-white font-semibold text-sm px-5 py-2.5 transition-colors cursor-pointer"
          >
            <Search className="w-4 h-4" />
            {loading ? 'Finding routes…' : 'Search Journeys'}
          </button>
        </div>
      </form>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      {disclaimer && (
        <p className="text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5">
          <strong>Data note:</strong> {disclaimer}
        </p>
      )}

      {options !== null && options.length === 0 && !loading && !error && (
        <div className="bg-white rounded-xl border border-slate-200 p-8 text-center space-y-2">
          <p className="text-base font-bold text-[#0B1F3A]">No direct or 1-transfer route found in reference dataset</p>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            We do not invent route availability. Try selecting &ldquo;All Modes&rdquo; or check the individual tracking maps for nearby corridors.
          </p>
        </div>
      )}

      {options && options.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-[#0B1F3A]">
            {options.length} route option{options.length > 1 ? 's' : ''} found
          </h2>

          {options.map((opt) => (
            <article
              key={opt.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 hover:border-slate-300 transition-colors"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center rounded-md bg-[#0B1F3A] px-2.5 py-1 text-xs font-semibold text-white">
                    {opt.type === 'direct' ? 'Direct Route' : '1 Interchange'}
                  </span>
                  <DataSourceBadge source={opt.dataConfidence === 'scheduled' ? 'scheduled' : 'estimated'} />
                </div>
                <div className="flex items-center gap-4 text-sm">
                  <span className="inline-flex items-center gap-1.5 text-slate-700 font-medium">
                    <Clock className="w-4 h-4 text-slate-400" />
                    {opt.totalEstimatedMinutes ? `~${opt.totalEstimatedMinutes} min` : 'Duration N/A'}
                  </span>
                  <span className="font-bold text-[#0B1F3A]">
                    {opt.totalFareNgn
                      ? `${formatNgn(opt.totalFareNgn.min)} – ${formatNgn(opt.totalFareNgn.max)}`
                      : 'Fare not reported'}
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                {opt.legs.map((leg, i) => (
                  <div key={`${opt.id}-${i}`} className="space-y-2">
                    {i === 1 && opt.interchangeStop && (
                      <div className="flex items-center gap-2 text-xs text-slate-600 bg-slate-50 rounded-lg px-3 py-2 border border-dashed border-slate-300">
                        <Footprints className="w-4 h-4 text-[#EA580C] shrink-0" />
                        <span>{opt.walkingNote}</span>
                      </div>
                    )}
                    <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className="font-mono text-xs font-bold px-2 py-0.5 rounded text-white"
                            style={{ backgroundColor: leg.route.colorHex }}
                          >
                            {leg.route.code}
                          </span>
                          <span className="text-sm font-bold text-[#0B1F3A]">{leg.route.name}</span>
                          <DataSourceBadge source={leg.fareSource} compact />
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-600">
                          <span className="font-semibold text-slate-800">{leg.fromStop.name}</span>
                          <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                          <span className="font-semibold text-slate-800">{leg.toStop.name}</span>
                        </div>
                        {leg.disruptions.length > 0 && (
                          <p className="inline-flex items-center gap-1 text-xs font-medium text-amber-800 pt-0.5">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            {leg.disruptions[0].title}
                          </p>
                        )}
                      </div>
                      <div className="text-xs text-slate-500 sm:text-right shrink-0 space-y-0.5">
                        <p className="font-semibold text-[#0B1F3A]">
                          {leg.estimatedMinutes ? `~${leg.estimatedMinutes} min` : '—'}
                        </p>
                        <p>Fare updated {formatRelativeTime(leg.route.fareUpdatedAt)}</p>
                        <Link
                          href={`/track/${leg.route.modeCategory}`}
                          className="text-[#EA580C] font-semibold hover:underline inline-block"
                        >
                          View on map →
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
