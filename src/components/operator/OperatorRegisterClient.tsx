'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Building2, CheckCircle2, FileCheck2 } from 'lucide-react';
import type { City } from '@/lib/types';

export function OperatorRegisterClient({ cities }: { cities: City[] }) {
  const [cityId, setCityId] = useState(cities[0]?.id ?? '');
  const [name, setName] = useState('');
  const [legalName, setLegalName] = useState('');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [website, setWebsite] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch('/api/operators', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cityId,
          name,
          legalName,
          registrationNumber,
          contactEmail,
          contactPhone,
          website,
          description,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Please review required fields.');
      } else {
        setSubmittedId(data.operator.id);
      }
    } catch {
      setError('Network error submitting operator application.');
    } finally {
      setSubmitting(false);
    }
  }

  if (submittedId) {
    return (
      <div className="bg-white rounded-2xl border border-emerald-200 p-8 text-center space-y-4">
        <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
        <h2 className="text-xl font-bold text-[#0B1F3A]">Application Received</h2>
        <p className="text-sm text-slate-600 max-w-md mx-auto">
          Reference ID: <span className="font-mono font-bold">{submittedId}</span>. Your organisation starts as <strong>Pending Verification</strong>. Only administrators can grant verified operator status or enable live GPS ingest keys.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            href="/operator/dashboard"
            className="rounded-lg bg-[#0B1F3A] text-white px-4 py-2 text-sm font-semibold"
          >
            Go to Operator Dashboard
          </Link>
          <Link
            href="/admin"
            className="rounded-lg border border-slate-200 text-[#0B1F3A] px-4 py-2 text-sm font-semibold"
          >
            Review in Admin Console
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-5 shadow-sm"
    >
      <div className="flex items-center gap-2.5">
        <Building2 className="w-5 h-5 text-[#EA580C]" />
        <h2 className="text-lg font-bold text-[#0B1F3A]">Organisation Details</h2>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-800">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="block">
          <span className="block text-xs font-semibold text-slate-700 mb-1">Operating City *</span>
          <select
            value={cityId}
            onChange={(e) => setCityId(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
          >
            {cities.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.status})
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="block text-xs font-semibold text-slate-700 mb-1">Trading / Brand Name *</span>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Eko Transit Shuttles"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
          />
        </label>

        <label className="block">
          <span className="block text-xs font-semibold text-slate-700 mb-1">Registered Legal Name *</span>
          <input
            type="text"
            required
            value={legalName}
            onChange={(e) => setLegalName(e.target.value)}
            placeholder="e.g. Eko Transit Limited"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
          />
        </label>

        <label className="block">
          <span className="block text-xs font-semibold text-slate-700 mb-1">CAC / Permit Number</span>
          <input
            type="text"
            value={registrationNumber}
            onChange={(e) => setRegistrationNumber(e.target.value)}
            placeholder="RC-XXXXXXX"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono"
          />
        </label>

        <label className="block">
          <span className="block text-xs font-semibold text-slate-700 mb-1">Official Email *</span>
          <input
            type="email"
            required
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            placeholder="operations@example.ng"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
          />
        </label>

        <label className="block">
          <span className="block text-xs font-semibold text-slate-700 mb-1">Phone Number *</span>
          <input
            type="tel"
            required
            value={contactPhone}
            onChange={(e) => setContactPhone(e.target.value)}
            placeholder="+234 800 000 0000"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
          />
        </label>
      </div>

      <label className="block">
        <span className="block text-xs font-semibold text-slate-700 mb-1">Website (optional)</span>
        <input
          type="url"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          placeholder="https://example.ng"
          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
        />
      </label>

      <label className="block">
        <span className="block text-xs font-semibold text-slate-700 mb-1">Routes, Fleet &amp; GPS Readiness *</span>
        <textarea
          required
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe your corridors, transport category (bus/rail/ferry/other), fleet size, and whether you have GPS hardware or GTFS-RT feeds."
          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
        />
      </label>

      <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 flex items-start gap-3 text-xs text-slate-600">
        <FileCheck2 className="w-4 h-4 text-[#0B1F3A] shrink-0 mt-0.5" />
        <p>
          <strong>Verification documents:</strong> Once Supabase Storage is configured in production, operators upload private CAC certificates, LAMATA/LASWA permits, and insurance proofs directly to the encrypted `operator_documents` bucket.
        </p>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full sm:w-auto rounded-lg bg-[#EA580C] hover:bg-[#C2410C] text-white font-semibold text-sm px-6 py-2.5 disabled:opacity-60 cursor-pointer"
      >
        {submitting ? 'Submitting…' : 'Submit Verification Application'}
      </button>
    </form>
  );
}
