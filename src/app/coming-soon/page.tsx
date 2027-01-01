'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, ArrowRight } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';

export default function ComingSoonPage() {
  const router = useRouter();
  const [showBuilder, setShowBuilder] = useState(false);
  const [key, setKey] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleUnlock(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/builder-access', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key }),
      });
      if (!res.ok) {
        setError('Invalid builder key.');
      } else {
        router.push('/');
        router.refresh();
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[85vh] flex flex-col items-center justify-center px-4 py-16 bg-gradient-to-b from-slate-50 to-white">
      <div className="max-w-xl w-full text-center space-y-6">
        <div className="flex justify-center">
          <Logo />
        </div>

        <span className="inline-flex items-center rounded-full bg-orange-50 border border-orange-200 px-3.5 py-1 text-xs font-semibold text-[#EA580C] uppercase tracking-wider">
          Launching Soon · Lagos, Nigeria
        </span>

        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0B1F3A]">
          Move Smarter. Travel Better.
        </h1>

        <p className="text-base text-slate-600 leading-relaxed">
          <strong>LiveBus NG</strong> is preparing Nigeria’s unified public transportation platform for buses, BRT, rail, ferries, route planning, and Cowry transport payments.
        </p>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-left space-y-2 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-[#0B1F3A]">
            What’s Coming
          </p>
          <ul className="text-sm text-slate-600 space-y-1.5 list-disc pl-5">
            <li>Dedicated tracking maps for Bus, Rail, Water, and Last-Mile transport</li>
            <li>Multimodal route planner across Lagos corridors</li>
            <li>Verified operator advisories &amp; community commuter reports</li>
            <li>Cowry card &amp; Transport Wallet integration</li>
          </ul>
        </div>

        <div className="pt-4">
          {!showBuilder ? (
            <button
              type="button"
              onClick={() => setShowBuilder(true)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-[#0B1F3A] transition-colors cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              Builder Access
            </button>
          ) : (
            <form
              onSubmit={handleUnlock}
              className="max-w-xs mx-auto bg-white rounded-xl border border-slate-200 p-4 space-y-3 shadow-sm text-left"
            >
              <label className="block">
                <span className="block text-xs font-semibold text-slate-700 mb-1">
                  Builder Access Key
                </span>
                <input
                  type="password"
                  required
                  value={key}
                  onChange={(e) => setKey(e.target.value)}
                  placeholder="Enter builder key"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </label>
              {error && <p className="text-xs text-red-600">{error}</p>}
              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#0B1F3A] hover:bg-[#122E54] text-white text-xs font-semibold py-2 cursor-pointer disabled:opacity-60"
              >
                {loading ? 'Unlocking…' : 'Unlock Full Site'}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
