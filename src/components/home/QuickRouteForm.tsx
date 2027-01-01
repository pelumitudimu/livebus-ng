'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, MapPin, Navigation } from 'lucide-react';
import type { Stop } from '@/lib/types';

export function QuickRouteForm({ stops }: { stops: Stop[] }) {
  const router = useRouter();
  const [origin, setOrigin] = useState(stops[0]?.id ?? '');
  const [destination, setDestination] = useState(stops.find((s) => s.code === 'TBS')?.id ?? stops[1]?.id ?? '');
  const [mode, setMode] = useState('all');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams({ origin, destination, mode });
    router.push(`/routes?${params.toString()}`);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-2xl border border-slate-200 shadow-lg p-4 sm:p-5 space-y-3"
    >
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        <label className="md:col-span-4 block">
          <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
            Starting Point
          </span>
          <div className="relative">
            <MapPin className="w-4 h-4 text-[#0B1F3A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              id="quick-origin"
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 py-2.5 text-sm font-medium text-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#EA580C]/40 focus:border-[#EA580C]"
            >
              {stops.map((stop) => (
                <option key={stop.id} value={stop.id}>
                  {stop.name} ({stop.area})
                </option>
              ))}
            </select>
          </div>
        </label>

        <label className="md:col-span-4 block">
          <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
            Destination
          </span>
          <div className="relative">
            <Navigation className="w-4 h-4 text-[#EA580C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              id="quick-destination"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 py-2.5 text-sm font-medium text-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#EA580C]/40 focus:border-[#EA580C]"
            >
              {stops.map((stop) => (
                <option key={stop.id} value={stop.id}>
                  {stop.name} ({stop.area})
                </option>
              ))}
            </select>
          </div>
        </label>

        <label className="md:col-span-2 block">
          <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
            Mode
          </span>
          <select
            id="quick-mode"
            value={mode}
            onChange={(e) => setMode(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#EA580C]/40 focus:border-[#EA580C]"
          >
            <option value="all">All Modes</option>
            <option value="bus">Bus / BRT</option>
            <option value="rail">Rail</option>
            <option value="water">Ferry / Water</option>
            <option value="other">Keke / Feeder</option>
          </select>
        </label>

        <div className="md:col-span-2 flex items-end">
          <button
            type="submit"
            id="quick-plan-submit"
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#EA580C] hover:bg-[#C2410C] text-white font-semibold text-sm py-2.5 px-4 transition-colors cursor-pointer"
          >
            Find Route
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
      <p className="text-[11px] text-slate-500">
        Multimodal planning supports bus-to-rail, ferry-to-bus, and last-mile Keke connections across Lagos reference stops.
      </p>
    </form>
  );
}
