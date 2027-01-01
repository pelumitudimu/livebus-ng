import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Bell, CreditCard, MapPin, MessageSquarePlus, Shield } from 'lucide-react';
import { getStore } from '@/lib/store';
import { formatNgn, formatRelativeTime } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'User Dashboard',
  description: 'Commuter dashboard for saved routes, Cowry integration status, payment history, and submitted reports.',
};

export default function UserDashboardPage() {
  const store = getStore();
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <span className="inline-flex items-center rounded-md bg-slate-100 border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700 uppercase tracking-wider">
            Commuter Workspace (Guest / DEMO)
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#0B1F3A]">User Dashboard</h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Sign-in is powered by Supabase Authentication once configured. Preview your commuter shortcuts, payment log, and recent service notifications below.
          </p>
        </div>
        <Link
          href="/routes"
          className="inline-flex items-center gap-2 rounded-lg bg-[#EA580C] hover:bg-[#C2410C] text-white px-4 py-2 text-sm font-semibold"
        >
          <MapPin className="w-4 h-4" />
          Plan a Journey
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Link href="/payments" className="bg-white rounded-2xl border border-slate-200 p-5 hover:border-[#EA580C] transition-colors space-y-2">
          <CreditCard className="w-5 h-5 text-[#EA580C]" />
          <h2 className="font-bold text-[#0B1F3A]">Cowry Card &amp; Payments</h2>
          <p className="text-xs text-slate-600">
            Integration status: <strong>Approval Required</strong>. {store.transactions.length} logged requests.
          </p>
        </Link>

        <Link href="/report" className="bg-white rounded-2xl border border-slate-200 p-5 hover:border-[#EA580C] transition-colors space-y-2">
          <MessageSquarePlus className="w-5 h-5 text-[#0B1F3A]" />
          <h2 className="font-bold text-[#0B1F3A]">Community Reports</h2>
          <p className="text-xs text-slate-600">
            {store.reports.filter((r) => r.verificationStatus !== 'removed').length} active commuter updates across Lagos.
          </p>
        </Link>

        <Link href="/updates" className="bg-white rounded-2xl border border-slate-200 p-5 hover:border-[#EA580C] transition-colors space-y-2">
          <Bell className="w-5 h-5 text-[#0B1F3A]" />
          <h2 className="font-bold text-[#0B1F3A]">Service Notifications</h2>
          <p className="text-xs text-slate-600">
            {store.serviceUpdates.length} latest advisories and integration alerts.
          </p>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
          <h2 className="text-base font-bold text-[#0B1F3A]">Recent Payment Requests</h2>
          {store.transactions.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200">
              No payment or balance-check requests yet.
            </p>
          ) : (
            <div className="space-y-2">
              {store.transactions.slice(0, 5).map((tx) => (
                <div key={tx.id} className="flex items-center justify-between text-xs rounded-lg bg-slate-50 border border-slate-100 p-3">
                  <div>
                    <p className="font-mono font-bold text-[#0B1F3A]">{tx.reference}</p>
                    <p className="text-slate-600">{tx.providerName} · {tx.transactionType.replace('_', ' ')}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-[#0B1F3A]">{tx.amountNgn > 0 ? formatNgn(tx.amountNgn) : 'Lookup'}</p>
                    <p className="text-slate-400">{tx.status.replace('_', ' ')}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
          <h2 className="text-base font-bold text-[#0B1F3A]">Authentication &amp; Data Privacy</h2>
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2 text-xs text-slate-600 leading-relaxed">
            <div className="flex items-center gap-2 font-semibold text-[#0B1F3A]">
              <Shield className="w-4 h-4 text-[#EA580C]" />
              Supabase Auth + Row Level Security Ready
            </div>
            <p>
              Set <code className="font-mono bg-white px-1 rounded">NEXT_PUBLIC_SUPABASE_URL</code> and <code className="font-mono bg-white px-1 rounded">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to enable account sign-in, saved favorite corridors, and private transaction receipts isolated per user by PostgreSQL RLS policies.
            </p>
          </div>
          <div className="space-y-2 pt-1">
            {store.serviceUpdates.slice(0, 2).map((u) => (
              <div key={u.id} className="rounded-lg bg-slate-50 border border-slate-100 p-3 text-xs">
                <p className="font-semibold text-[#0B1F3A]">{u.title}</p>
                <p className="text-slate-500 mt-0.5">{formatRelativeTime(u.startsAt)}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
