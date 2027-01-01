'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Bus, Megaphone, Radio, ShieldAlert } from 'lucide-react';
import type { OperatorProfile, PassengerReport, ServiceUpdate, TransitRoute } from '@/lib/types';
import { ReportStatusBadge, SeverityBadge } from '@/components/ui/Badges';
import { formatRelativeTime } from '@/lib/utils';

export function OperatorDashboardClient({
  operators,
  routes,
  reports,
  initialUpdates,
  cityId,
}: {
  operators: OperatorProfile[];
  routes: TransitRoute[];
  reports: PassengerReport[];
  initialUpdates: ServiceUpdate[];
  cityId: string;
}) {
  const [updates, setUpdates] = useState(initialUpdates);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [routeCode, setRouteCode] = useState(routes[0]?.code ?? '');
  const [severity, setSeverity] = useState('advisory');
  const [operatorName, setOperatorName] = useState(operators[0]?.name ?? 'Operator Demo');
  const [feedback, setFeedback] = useState<string | null>(null);

  async function publishUpdate(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    const res = await fetch('/api/updates', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        cityId,
        operatorName,
        routeCode,
        modeCategory: routes.find((r) => r.code === routeCode)?.modeCategory ?? 'bus',
        title,
        body,
        severity,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setUpdates((prev) => [data.update, ...prev]);
      setTitle('');
      setBody('');
      setFeedback('Update published. (Tagged community-level until real Supabase operator auth is enabled.)');
    }
  }

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <p className="text-xs text-slate-500 font-medium">Registered Operators</p>
          <p className="text-2xl font-extrabold text-[#0B1F3A] mt-1">{operators.length}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <p className="text-xs text-slate-500 font-medium">Mapped Routes</p>
          <p className="text-2xl font-extrabold text-[#0B1F3A] mt-1">{routes.length}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <p className="text-xs text-slate-500 font-medium">Live GPS Vehicles</p>
          <p className="text-2xl font-extrabold text-[#EA580C] mt-1">0</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <p className="text-xs text-slate-500 font-medium">Passenger Reports</p>
          <p className="text-2xl font-extrabold text-[#0B1F3A] mt-1">{reports.length}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Publish Advisory Form */}
        <form
          onSubmit={publishUpdate}
          className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-4"
        >
          <h2 className="text-base font-bold text-[#0B1F3A] flex items-center gap-2">
            <Megaphone className="w-4 h-4 text-[#EA580C]" />
            Publish Service Update
          </h2>
          {feedback && (
            <div className="rounded-lg bg-blue-50 border border-blue-200 px-3 py-2 text-xs text-blue-900">
              {feedback}
            </div>
          )}
          <label className="block">
            <span className="block text-xs font-semibold text-slate-700 mb-1">Operator Profile</span>
            <select
              value={operatorName}
              onChange={(e) => setOperatorName(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
            >
              {operators.map((op) => (
                <option key={op.id} value={op.name}>
                  {op.name} ({op.verificationStatus})
                </option>
              ))}
            </select>
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="block text-xs font-semibold text-slate-700 mb-1">Route</span>
              <select
                value={routeCode}
                onChange={(e) => setRouteCode(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-mono"
              >
                {routes.map((r) => (
                  <option key={r.id} value={r.code}>
                    {r.code}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="block text-xs font-semibold text-slate-700 mb-1">Severity</span>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
              >
                <option value="info">Info</option>
                <option value="advisory">Advisory</option>
                <option value="minor_delay">Minor Delay</option>
                <option value="major_delay">Major Delay</option>
                <option value="disruption">Disruption</option>
                <option value="service_restored">Restored</option>
              </select>
            </label>
          </div>
          <label className="block">
            <span className="block text-xs font-semibold text-slate-700 mb-1">Headline *</span>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Temporary diversion at Ojota flyover"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </label>
          <label className="block">
            <span className="block text-xs font-semibold text-slate-700 mb-1">Message *</span>
            <textarea
              required
              rows={3}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Provide affected stops, estimated resolution, and alternatives."
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </label>
          <button
            type="submit"
            className="w-full rounded-lg bg-[#0B1F3A] hover:bg-[#122E54] text-white font-semibold text-sm py-2.5 cursor-pointer"
          >
            Publish Advisory
          </button>
        </form>

        {/* GPS Telemetry API + Recent Updates */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <h2 className="text-base font-bold text-[#0B1F3A] flex items-center gap-2">
              <Radio className="w-4 h-4 text-[#EA580C]" />
              GPS Telemetry Ingest API
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Verified operators stream vehicle coordinates to our secure server endpoint using an issued <code className="font-mono bg-slate-100 px-1 rounded">x-operator-api-key</code> header. Unauthorised requests are rejected with HTTP 401.
            </p>
            <pre className="rounded-xl bg-[#0B1F3A] text-slate-100 p-4 text-xs font-mono overflow-x-auto">{`POST /api/telemetry/position
Header: x-operator-api-key: <issued-operator-key>
Content-Type: application/json

{
  "vehicleId": "BRT-442",
  "routeCode": "BRT-1",
  "lat": 6.5568,
  "lng": 3.3682,
  "speedKmh": 34.5,
  "direction": "Inbound (Southbound)"
}`}</pre>
            <div className="flex flex-wrap gap-3 text-xs pt-1">
              <Link href="/operator/register" className="text-[#EA580C] font-semibold hover:underline">
                Apply for API key →
              </Link>
              <Link href="/track/bus" className="text-[#0B1F3A] font-semibold hover:underline">
                View Bus Tracking map →
              </Link>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <h2 className="text-base font-bold text-[#0B1F3A] flex items-center gap-2">
              <Bus className="w-4 h-4 text-[#0B1F3A]" />
              Recent Advisories &amp; Schedules
            </h2>
            <div className="space-y-2.5">
              {updates.slice(0, 4).map((u) => (
                <div key={u.id} className="rounded-lg border border-slate-100 bg-slate-50 p-3 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <SeverityBadge severity={u.severity} />
                      <ReportStatusBadge status={u.verificationStatus} />
                    </div>
                    <span className="text-[11px] text-slate-400">{formatRelativeTime(u.startsAt)}</span>
                  </div>
                  <p className="text-sm font-semibold text-[#0B1F3A]">{u.title}</p>
                  <p className="text-xs text-slate-600">{u.body}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 flex items-start gap-2.5 text-xs text-amber-900">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
            <p>
              <strong>Security note:</strong> In production, this portal enforces Supabase Auth + operator membership RLS so operators can only edit their own vehicles, schedules, and advisories.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
