import React from 'react';
import type { Metadata } from 'next';
import { catalog, getStore } from '@/lib/store';
import { listPaymentProviders } from '@/lib/payments/providers';
import { AdminDashboardClient } from '@/components/admin/AdminDashboardClient';

export const metadata: Metadata = {
  title: 'Admin Dashboard',
  description: 'Platform administration, operator verification, passenger report moderation, cities, and API integration monitoring.',
};

export default function AdminPage() {
  const store = getStore();
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="space-y-2">
        <span className="inline-flex items-center rounded-md bg-[#0B1F3A] px-2.5 py-1 text-[11px] font-semibold text-white uppercase tracking-wider">
          Administration Console
        </span>
        <h1 className="text-3xl font-extrabold tracking-tight text-[#0B1F3A]">Admin Dashboard</h1>
        <p className="text-sm sm:text-base text-slate-600 max-w-2xl">
          Verify transport operators, moderate community reports, monitor external API feeds, and oversee multi-city rollout.
        </p>
      </div>

      <AdminDashboardClient
        initialOperators={store.operators}
        initialReports={store.reports}
        cities={catalog.cities}
        integrations={catalog.integrations}
        providers={listPaymentProviders()}
        auditLogs={store.auditLogs}
      />
    </div>
  );
}
