import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { catalog } from '@/lib/store';
import { RoutePlannerClient } from '@/components/routes/RoutePlannerClient';

export const metadata: Metadata = {
  title: 'Find a Route',
  description: 'Plan multimodal public transport journeys across Lagos buses, BRT, rail, ferries, and last-mile Keke connectors.',
};

export default function RoutesPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="space-y-2">
        <span className="inline-flex items-center rounded-md bg-[#0B1F3A] px-2.5 py-1 text-[11px] font-semibold text-white uppercase tracking-wider">
          Lagos Launch Network
        </span>
        <h1 className="text-3xl font-extrabold tracking-tight text-[#0B1F3A]">Find a Route</h1>
        <p className="text-sm sm:text-base text-slate-600 max-w-2xl">
          Compare direct corridors and multimodal transfers (such as Ferry-to-Rail or Bus-to-Rail) using verified stop locations, indicative fare ranges, and active disruption alerts.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-500">
            Loading route planner…
          </div>
        }
      >
        <RoutePlannerClient stops={catalog.stops} />
      </Suspense>
    </div>
  );
}
