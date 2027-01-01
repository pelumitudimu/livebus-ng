'use client';

import React, { useState } from 'react';
import {
  Activity,
  Building2,
  CheckCircle2,
  Globe2,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import type {
  City,
  IntegrationFeedStatus,
  OperatorProfile,
  PassengerReport,
  PaymentProviderInfo,
} from '@/lib/types';
import { ReportStatusBadge } from '@/components/ui/Badges';
import { formatRelativeTime } from '@/lib/utils';

export function AdminDashboardClient({
  initialOperators,
  initialReports,
  cities,
  integrations,
  providers,
  auditLogs,
}: {
  initialOperators: OperatorProfile[];
  initialReports: PassengerReport[];
  cities: City[];
  integrations: IntegrationFeedStatus[];
  providers: PaymentProviderInfo[];
  auditLogs: { id: string; action: string; entityType: string; note: string; createdAt: string }[];
}) {
  const [operators, setOperators] = useState(initialOperators);
  const [reports, setReports] = useState(initialReports);

  async function updateOperator(id: string, verificationStatus: 'verified' | 'rejected' | 'suspended') {
    const res = await fetch(`/api/operators/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ verificationStatus }),
    });
    if (res.ok) {
      const data = await res.json();
      setOperators((prev) => prev.map((op) => (op.id === id ? data.operator : op)));
    }
  }

  async function moderateReport(id: string, action: 'verify' | 'mark_stale' | 'remove') {
    const res = await fetch(`/api/reports/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action }),
    });
    if (res.ok) {
      const data = await res.json();
      setReports((prev) => prev.map((r) => (r.id === id ? data.report : r)));
    }
  }

  return (
    <div className="space-y-8">
      <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 flex items-start gap-2.5 text-xs text-amber-950">
        <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
        <p>
          <strong>RBAC Production Requirement:</strong> This console is open in local DEMO mode for testing. In production, access is restricted to profiles with <code className="font-mono bg-white px-1 rounded">role = &apos;admin&apos;</code> enforced by Supabase Auth and PostgreSQL Row Level Security.
        </p>
      </div>

      {/* Multi-city & Integration Health */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
          <h2 className="text-base font-bold text-[#0B1F3A] flex items-center gap-2">
            <Globe2 className="w-4 h-4 text-[#EA580C]" />
            Cities &amp; Expansion
          </h2>
          <div className="divide-y divide-slate-100">
            {cities.map((c) => (
              <div key={c.id} className="py-2.5 flex items-center justify-between text-sm">
                <div>
                  <p className="font-semibold text-[#0B1F3A]">{c.name}</p>
                  <p className="text-xs text-slate-500">{c.state}, {c.country}</p>
                </div>
                <span
                  className={`rounded-md px-2 py-0.5 text-[11px] font-semibold uppercase ${
                    c.status === 'active'
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'bg-slate-100 text-slate-600 border border-slate-200'
                  }`}
                >
                  {c.status}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
          <h2 className="text-base font-bold text-[#0B1F3A] flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#EA580C]" />
            Data &amp; Payment Integrations
          </h2>
          <div className="space-y-2.5">
            {integrations.map((int) => (
              <div key={int.id} className="rounded-lg bg-slate-50 border border-slate-100 p-3 text-xs space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[#0B1F3A]">{int.name}</span>
                  <span
                    className={`rounded px-2 py-0.5 font-semibold uppercase text-[10px] ${
                      int.status === 'connected'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-900'
                    }`}
                  >
                    {int.status.replace('_', ' ')}
                  </span>
                </div>
                <p className="text-slate-600">{int.requiredAction}</p>
              </div>
            ))}
            <p className="text-[11px] text-slate-500 pt-1">
              Payment providers registered: {providers.map((p) => p.slug).join(', ')}.
            </p>
          </div>
        </section>
      </div>

      {/* Operator Verification Queue */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
        <h2 className="text-base font-bold text-[#0B1F3A] flex items-center gap-2">
          <Building2 className="w-4 h-4 text-[#0B1F3A]" />
          Operator Verification Queue
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs text-slate-500 uppercase tracking-wider">
                <th className="py-2 pr-4">Organisation</th>
                <th className="py-2 pr-4">Contact</th>
                <th className="py-2 pr-4">Status</th>
                <th className="py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {operators.map((op) => (
                <tr key={op.id}>
                  <td className="py-3 pr-4">
                    <p className="font-semibold text-[#0B1F3A]">{op.name}</p>
                    <p className="text-xs text-slate-500">{op.legalName}</p>
                  </td>
                  <td className="py-3 pr-4 text-xs text-slate-600">
                    <p>{op.contactEmail}</p>
                    <p>{op.contactPhone}</p>
                  </td>
                  <td className="py-3 pr-4">
                    <span className="inline-flex rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold capitalize text-slate-700">
                      {op.verificationStatus.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="py-3 text-right space-x-2 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => updateOperator(op.id, 'verified')}
                      className="rounded-md bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1 text-xs font-semibold cursor-pointer"
                    >
                      Verify
                    </button>
                    <button
                      type="button"
                      onClick={() => updateOperator(op.id, 'suspended')}
                      className="rounded-md border border-slate-200 hover:bg-slate-50 text-slate-700 px-2.5 py-1 text-xs font-semibold cursor-pointer"
                    >
                      Suspend
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Passenger Reports Moderation */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
        <h2 className="text-base font-bold text-[#0B1F3A]">Passenger Report Moderation</h2>
        <div className="space-y-2.5">
          {reports.map((rep) => (
            <div key={rep.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-[#0B1F3A]">{rep.locationLabel}</span>
                  <ReportStatusBadge status={rep.verificationStatus} />
                </div>
                <p className="text-xs text-slate-600">{rep.details}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => moderateReport(rep.id, 'verify')}
                  className="inline-flex items-center gap-1 rounded-md bg-[#0B1F3A] text-white px-2.5 py-1 text-xs font-semibold cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Verify
                </button>
                <button
                  type="button"
                  onClick={() => moderateReport(rep.id, 'remove')}
                  className="inline-flex items-center gap-1 rounded-md border border-red-200 text-red-700 bg-white px-2.5 py-1 text-xs font-semibold cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Audit Log */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
        <h2 className="text-base font-bold text-[#0B1F3A]">Recent Platform Audit Logs</h2>
        <div className="space-y-2 text-xs font-mono">
          {auditLogs.slice(0, 10).map((log) => (
            <div key={log.id} className="flex flex-wrap items-center justify-between gap-2 rounded bg-slate-50 px-3 py-2 border border-slate-100">
              <span>
                <strong className="text-[#0B1F3A]">{log.action}</strong> — <span className="font-sans text-slate-600">{log.note}</span>
              </span>
              <span className="text-slate-400">{formatRelativeTime(log.createdAt)}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
