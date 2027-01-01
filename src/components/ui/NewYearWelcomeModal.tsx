'use client';

import React, { useEffect, useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';

const STORAGE_KEY = 'livebus_new_year_2027_seen';

export function NewYearWelcomeModal() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      if (!sessionStorage.getItem(STORAGE_KEY)) {
        const timer = setTimeout(() => setOpen(true), 250);
        return () => clearTimeout(timer);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  function handleClose() {
    setOpen(false);
    try {
      sessionStorage.setItem(STORAGE_KEY, '1');
    } catch {
      // ignore
    }
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-sm p-4"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-year-modal-title"
    >
      <div
        className="relative max-w-md w-full rounded-2xl bg-[#0B1F3A] text-white border border-orange-400/40 shadow-2xl p-6 sm:p-8 text-center space-y-5 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Subtle shine-shine shimmer overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full animate-[shimmer_2.8s_infinite]"
        />

        <button
          type="button"
          onClick={handleClose}
          aria-label="Close New Year greeting"
          className="absolute top-3.5 right-3.5 p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex justify-center">
          <Logo variant="dark" />
        </div>

        <div className="inline-flex items-center gap-2 rounded-full bg-[#EA580C]/20 border border-[#EA580C]/50 px-3.5 py-1 text-xs font-bold text-orange-300 uppercase tracking-wider">
          <Sparkles className="w-4 h-4 text-[#EA580C] animate-pulse" />
          <span>Happy New Year 2027</span>
          <Sparkles className="w-4 h-4 text-[#EA580C] animate-pulse" />
        </div>

        <div className="space-y-2">
          <h2 id="new-year-modal-title" className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            Move Smarter. Travel Better.
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            Wishing you safe, smooth, and connected journeys across Nigeria this New Year from the <strong className="text-white">LiveBus NG</strong> team.
          </p>
        </div>

        <div className="pt-2 flex justify-center">
          <button
            type="button"
            onClick={handleClose}
            className="rounded-lg bg-[#EA580C] hover:bg-[#C2410C] text-white font-semibold text-sm px-6 py-2.5 transition-colors cursor-pointer shadow-lg shadow-orange-950/40"
          >
            Continue to LiveBus NG
          </button>
        </div>
      </div>
    </div>
  );
}
