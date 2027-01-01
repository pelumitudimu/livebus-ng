import React from 'react';
import type { Metadata } from 'next';
import { catalog, getStore } from '@/lib/store';
import { ReportClient } from '@/components/report/ReportClient';

export const metadata: Metadata = {
  title: 'Passenger Reporting',
  description: 'Share real-time queue, availability, fare, and disruption reports across Nigerian public transport routes.',
};

export default function ReportPage() {
  const store = getStore();
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="space-y-2 max-w-2xl">
        <span className="inline-flex items-center rounded-md bg-orange-50 border border-orange-200 px-2.5 py-1 text-[11px] font-semibold text-[#EA580C] uppercase tracking-wider">
          Community Intelligence
        </span>
        <h1 className="text-3xl font-extrabold tracking-tight text-[#0B1F3A]">Passenger Reporting</h1>
        <p className="text-sm sm:text-base text-slate-600">
          Report transport availability, queues, delays, and fares. Reports are clearly labeled as community-reported, corroborated once 3 commuters confirm, or stale after expiry.
        </p>
      </div>

      <ReportClient
        initialReports={store.reports.filter((r) => r.verificationStatus !== 'removed')}
        modes={catalog.modes}
        cityId={catalog.cities[0].id}
      />
    </div>
  );
}
