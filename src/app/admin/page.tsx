import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ShieldAlert } from 'lucide-react';
import { catalog, getStore } from '@/lib/store';
import { listPaymentProviders } from '@/lib/payments/providers';
import { getServerAuthContext } from '@/lib/auth';
import { AdminDashboardClient } from '@/components/admin/AdminDashboardClient';

export const metadata: Metadata = {
  title: 'Admin Dashboard',
  description: 'Platform administration, operator verification, passenger report moderation, cities, and API integration monitoring.',
};

export default async function AdminPage() {
  const auth = await getServerAuthContext();

  if (!auth.isAdmin) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-700 flex items-center justify-center mx-auto border border-red-200">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-extrabold text-[#0B1F3A]">Administrator Access Required</h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          This console is restricted to verified LiveBus NG administrators. Ordinary commuters and unauthenticated visitors cannot access administrative operations.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <Link href="/login" className="rounded-lg bg-[#0B1F3A] text-white px-4 py-2 text-sm font-semibold">
            Sign In
          </Link>
          <Link href="/" className="rounded-lg border border-slate-200 text-slate-700 px-4 py-2 text-sm font-semibold">
            Return Home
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
          Administration Console · {auth.email}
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
