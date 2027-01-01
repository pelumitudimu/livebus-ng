'use client';

import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  MessageSquarePlus,
  ThumbsUp,
} from 'lucide-react';
import type { PassengerReport, TransportMode } from '@/lib/types';
import { ReportStatusBadge } from '@/components/ui/Badges';
import { formatNgn, formatRelativeTime } from '@/lib/utils';

export function ReportClient({
  initialReports,
  modes,
  cityId,
}: {
  initialReports: PassengerReport[];
  modes: TransportMode[];
  cityId: string;
}) {
  const [reports, setReports] = useState<PassengerReport[]>(initialReports);
  const [modeId, setModeId] = useState(modes[0]?.id ?? '');
  const [routeCode, setRouteCode] = useState('');
  const [locationLabel, setLocationLabel] = useState('');
  const [vehicleAvailability, setVehicleAvailability] = useState('normal');
  const [queueLength, setQueueLength] = useState('moderate');
  const [reportedFare, setReportedFare] = useState('');
  const [delayStatus, setDelayStatus] = useState('on_time');
  const [disruptionFlag, setDisruptionFlag] = useState(false);
  const [details, setDetails] = useState('');
  const [reporterAlias, setReporterAlias] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cityId,
          modeId,
          routeCode,
          locationLabel,
          vehicleAvailability,
          queueLength,
          reportedFareNgn: reportedFare ? Number(reportedFare) : null,
          delayStatus,
          disruptionFlag,
          details,
          reporterAlias,
          website: '', // honeypot
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: data.error || 'Please check the form fields.' });
      } else {
        setReports((prev) => [data.report, ...prev]);
        setLocationLabel('');
        setRouteCode('');
        setReportedFare('');
        setDetails('');
        setDisruptionFlag(false);
        setFeedback({
          type: 'ok',
          text: 'Thank you! Your report is live as "Community Reported" and automatically expires after 4 hours.',
        });
      }
    } catch {
      setFeedback({ type: 'err', text: 'Network error while submitting report.' });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCorroborate(id: string) {
    try {
      const res = await fetch(`/api/reports/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'corroborate' }),
      });
      if (res.ok) {
        const data = await res.json();
        setReports((prev) => prev.map((r) => (r.id === id ? data.report : r)));
      }
    } catch {
      // ignore
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Submission Form */}
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4 shadow-sm"
      >
        <div className="flex items-center gap-2">
          <MessageSquarePlus className="w-5 h-5 text-[#EA580C]" />
          <h2 className="text-lg font-bold text-[#0B1F3A]">Submit a Commuter Report</h2>
        </div>
        <p className="text-xs text-slate-500">
          No account required. Reports help other commuters gauge queues, fares, and vehicle availability.
        </p>

        {feedback && (
          <div
            className={`rounded-lg px-3.5 py-2.5 text-xs font-medium border ${
              feedback.type === 'ok'
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-red-50 text-red-800 border-red-200'
            }`}
          >
            {feedback.text}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="block">
            <span className="block text-xs font-semibold text-slate-700 mb-1">Transport Type</span>
            <select
              id="report-mode"
              value={modeId}
              onChange={(e) => setModeId(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-[#0B1F3A]"
            >
              {modes.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="block text-xs font-semibold text-slate-700 mb-1">Route Code (optional)</span>
            <input
              id="report-route-code"
              type="text"
              value={routeCode}
              onChange={(e) => setRouteCode(e.target.value)}
              placeholder="e.g. BRT-1, LF-01"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </label>
        </div>

        <label className="block">
          <span className="block text-xs font-semibold text-slate-700 mb-1">Route, Stop or Terminal *</span>
          <input
            id="report-location"
            type="text"
            required
            value={locationLabel}
            onChange={(e) => setLocationLabel(e.target.value)}
            placeholder="e.g. Oshodi Transport Interchange"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
          />
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="block text-xs font-semibold text-slate-700 mb-1">Vehicle Availability</span>
            <select
              value={vehicleAvailability}
              onChange={(e) => setVehicleAvailability(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
            >
              <option value="plenty">Plenty</option>
              <option value="normal">Normal</option>
              <option value="few">Few</option>
              <option value="none">None available</option>
              <option value="unknown">Not sure</option>
            </select>
          </label>

          <label className="block">
            <span className="block text-xs font-semibold text-slate-700 mb-1">Queue Length</span>
            <select
              value={queueLength}
              onChange={(e) => setQueueLength(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
            >
              <option value="short">Short</option>
              <option value="moderate">Moderate</option>
              <option value="long">Long</option>
              <option value="severe">Severe</option>
              <option value="unknown">Not sure</option>
            </select>
          </label>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="block text-xs font-semibold text-slate-700 mb-1">Fare Paid (₦ optional)</span>
            <input
              type="number"
              min={50}
              max={200000}
              value={reportedFare}
              onChange={(e) => setReportedFare(e.target.value)}
              placeholder="e.g. 500"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </label>

          <label className="block">
            <span className="block text-xs font-semibold text-slate-700 mb-1">Delay Status</span>
            <select
              value={delayStatus}
              onChange={(e) => setDelayStatus(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
            >
              <option value="on_time">On time</option>
              <option value="minor_delay">Minor delay</option>
              <option value="major_delay">Major delay</option>
              <option value="suspended">Suspended</option>
              <option value="unknown">Unknown</option>
            </select>
          </label>
        </div>

        <label className="block">
          <span className="block text-xs font-semibold text-slate-700 mb-1">Details *</span>
          <textarea
            id="report-details"
            required
            rows={3}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Share helpful, factual observations (boarding wait, roadblock, weather, ticket counter status)…"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
          />
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
          <input
            type="text"
            value={reporterAlias}
            onChange={(e) => setReporterAlias(e.target.value)}
            placeholder="Display name (optional)"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
          />
          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={disruptionFlag}
              onChange={(e) => setDisruptionFlag(e.target.checked)}
              className="rounded border-slate-300 text-[#EA580C] focus:ring-[#EA580C]"
            />
            Flag active disruption
          </label>
        </div>

        <button
          type="submit"
          id="report-submit"
          disabled={submitting}
          className="w-full rounded-lg bg-[#EA580C] hover:bg-[#C2410C] disabled:opacity-60 text-white font-semibold text-sm py-2.5 transition-colors cursor-pointer"
        >
          {submitting ? 'Publishing report…' : 'Publish Report'}
        </button>
      </form>

      {/* Live Community Feed */}
      <div className="lg:col-span-7 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#0B1F3A]">Recent Commuter Reports</h2>
          <span className="text-xs text-slate-500">{reports.length} entries</span>
        </div>

        <div className="space-y-3">
          {reports.map((rep) => (
            <article
              key={rep.id}
              className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center rounded-md bg-[#0B1F3A] px-2 py-0.5 text-[11px] font-semibold text-white">
                    {rep.modeName}
                  </span>
                  {rep.routeCode && (
                    <span className="font-mono text-xs font-semibold text-slate-600">{rep.routeCode}</span>
                  )}
                  <ReportStatusBadge status={rep.verificationStatus} />
                </div>
                <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                  <Clock className="w-3.5 h-3.5" />
                  {formatRelativeTime(rep.createdAt)}
                </span>
              </div>

              <div>
                <h3 className="text-sm font-bold text-[#0B1F3A]">{rep.locationLabel}</h3>
                <p className="text-sm text-slate-600 mt-1">{rep.details}</p>
              </div>

              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600 bg-slate-50 rounded-lg px-3 py-2">
                <span>Availability: <strong className="capitalize">{rep.vehicleAvailability}</strong></span>
                <span>Queue: <strong className="capitalize">{rep.queueLength}</strong></span>
                <span>Delay: <strong className="capitalize">{rep.delayStatus.replace('_', ' ')}</strong></span>
                {rep.reportedFareNgn && (
                  <span>Fare reported: <strong>{formatNgn(rep.reportedFareNgn)}</strong></span>
                )}
              </div>

              <div className="flex items-center justify-between pt-1 text-xs text-slate-500">
                <span>By {rep.reporterAlias}</span>
                <button
                  type="button"
                  onClick={() => handleCorroborate(rep.id)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 px-2.5 py-1 font-semibold text-[#0B1F3A] hover:bg-slate-50 cursor-pointer"
                >
                  {rep.verificationStatus === 'corroborated' ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-teal-600" />
                  ) : (
                    <ThumbsUp className="w-3.5 h-3.5 text-slate-500" />
                  )}
                  Confirm ({rep.corroborationCount})
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
