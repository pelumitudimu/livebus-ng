import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { getStore } from '@/lib/store';
import { ReportStatusBadge, SeverityBadge } from '@/components/ui/Badges';
import { formatRelativeTime } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Transport Updates',
  description: 'Official operator advisories, disruption alerts, and verified service updates across Lagos corridors.',
};

export default function UpdatesPage() {
  const store = getStore();
  const updates = store.serviceUpdates;
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-3xl font-extrabold tracking-tight text-[#0B1F3A]">Transport Updates</h1>
          <p className="text-sm sm:text-base text-slate-600">
            Service notices, platform integration advisories, and route disruption updates.
          </p>
        </div>
        <Link
          href="/report"
          className="inline-flex items-center justify-center rounded-lg bg-[#EA580C] hover:bg-[#C2410C] px-4 py-2 text-sm font-semibold text-white transition-colors"
        >
          Report a Disruption
        </Link>
      </div>

      <div className="space-y-4">
        {updates.map((upd) => (
          <article
            key={upd.id}
            className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <SeverityBadge severity={upd.severity} />
                <ReportStatusBadge status={upd.verificationStatus} />
                {upd.routeCode && (
                  <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                    {upd.routeCode}
                  </span>
                )}
              </div>
              <span className="text-xs text-slate-400">{formatRelativeTime(upd.startsAt)}</span>
            </div>
            <h2 className="text-lg font-bold text-[#0B1F3A]">{upd.title}</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{upd.body}</p>
            <div className="flex items-center gap-1.5 text-xs text-slate-500 pt-1">
              {upd.verificationStatus === 'operator_verified' ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
              )}
              Published by <strong className="text-slate-700">{upd.operatorName}</strong>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
