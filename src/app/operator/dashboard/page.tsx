import React from 'react';
import type { Metadata } from 'next';
import { catalog, getStore } from '@/lib/store';
import { OperatorDashboardClient } from '@/components/operator/OperatorDashboardClient';

export const metadata: Metadata = {
  title: 'Operator Dashboard',
  description: 'Manage routes, vehicles, schedules, passenger reports, GPS feeds, and service updates.',
};

export default function OperatorDashboardPage() {
  const store = getStore();
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="space-y-2">
        <span className="inline-flex items-center rounded-md bg-[#0B1F3A] px-2.5 py-1 text-[11px] font-semibold text-white uppercase tracking-wider">
          Operator Portal (DEMO Preview)
        </span>
        <h1 className="text-3xl font-extrabold tracking-tight text-[#0B1F3A]">Operator Dashboard</h1>
        <p className="text-sm sm:text-base text-slate-600 max-w-2xl">
          Publish service advisories, inspect passenger reports, monitor corridor schedules, and integrate your live GPS telemetry feed.
        </p>
      </div>

      <OperatorDashboardClient
        operators={store.operators}
        routes={catalog.routes}
        reports={store.reports}
        initialUpdates={store.serviceUpdates}
        cityId={catalog.cities[0].id}
      />
    </div>
  );
}
