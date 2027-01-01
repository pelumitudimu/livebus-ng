import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ShieldAlert } from 'lucide-react';
import { catalog, getStore } from '@/lib/store';
import { getServerAuthContext } from '@/lib/auth';
import { OperatorDashboardClient } from '@/components/operator/OperatorDashboardClient';

export const metadata: Metadata = {
  title: 'Operator Dashboard',
  description: 'Manage routes, vehicles, schedules, passenger reports, GPS feeds, and service updates.',
};

export default async function OperatorDashboardPage() {
  const auth = await getServerAuthContext();

  if (!auth.isOperator) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center mx-auto border border-amber-200">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-extrabold text-[#0B1F3A]">Operator Sign-In Required</h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          Only verified transport operator members and administrators can access the Operator Portal.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <Link href="/login" className="rounded-lg bg-[#0B1F3A] text-white px-4 py-2 text-sm font-semibold">
            Sign In
          </Link>
          <Link href="/operator/register" className="rounded-lg bg-[#EA580C] text-white px-4 py-2 text-sm font-semibold">
            Register Organisation
          </Link>
        </div>
      </div>
    );
  }

  const store = getStore();
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="space-y-2">
        <span className="inline-flex items-center rounded-md bg-[#0B1F3A] px-2.5 py-1 text-[11px] font-semibold text-white uppercase tracking-wider">
          Operator Portal · {auth.email}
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
