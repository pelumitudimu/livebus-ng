'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { X, Sparkles } from 'lucide-react';

export function FounderModalTrigger({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={className}
      >
        {children}
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4"
          onClick={() => setOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="founder-modal-title"
        >
          <div
            className="bg-white text-slate-900 rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-5 relative max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close founder info"
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-4 pr-8">
              <Image
                src="/images/founder-pelumi.webp"
                alt="Pelumi Oluwatudimu — Founder & Developer, LiveBus NG"
                width={72}
                height={72}
                className="w-18 h-18 rounded-2xl object-cover shrink-0 border-2 border-[#EA580C]/30"
              />
              <div>
                <span className="inline-flex items-center rounded-md bg-orange-50 border border-orange-200 px-2 py-0.5 text-[10px] font-semibold text-[#EA580C] uppercase tracking-wider">
                  Founder &amp; Developer
                </span>
                <h2 id="founder-modal-title" className="text-xl font-extrabold text-[#0B1F3A] mt-1">
                  Pelumi Oluwatudimu
                </h2>
                <p className="text-xs font-medium text-slate-500">Founder &amp; Developer, LiveBus NG</p>
              </div>
            </div>

            <div className="space-y-2.5 text-sm text-slate-600 leading-relaxed">
              <p>
                Pelumi Oluwatudimu is the founder and developer of LiveBus NG, a Nigerian mobility technology initiative created to make public transportation information more accessible, connected and convenient.
              </p>
              <p>
                With an interest in technology, innovation and solving everyday Nigerian problems, he is working towards building a platform that brings different public transportation systems together.
              </p>
              <p>
                His vision is to make it easier for commuters to discover routes, understand available transport options, access reliable travel information and navigate their cities with confidence.
              </p>
              <p>
                LiveBus NG is being developed with the ambition of transforming how Nigerians discover and interact with public transportation.
              </p>
            </div>

            <div className="rounded-xl bg-orange-50 border border-orange-200 px-4 py-3 flex items-center gap-2.5 text-sm font-bold text-[#EA580C]">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>Happy New Year! Wishing you smarter, safer journeys ahead.</span>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 px-4 py-2 text-sm font-semibold cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
