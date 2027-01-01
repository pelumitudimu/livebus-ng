import React from 'react';
import type { Metadata } from 'next';
import { catalog } from '@/lib/store';
import { OperatorRegisterClient } from '@/components/operator/OperatorRegisterClient';

export const metadata: Metadata = {
  title: 'Operator Registration',
  description: 'Apply to become a verified transport operator on LiveBus NG and stream live GPS telemetry.',
};

export default function OperatorRegisterPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="space-y-2">
        <span className="inline-flex items-center rounded-md bg-[#0B1F3A] px-2.5 py-1 text-[11px] font-semibold text-white uppercase tracking-wider">
          Operator Onboarding
        </span>
        <h1 className="text-3xl font-extrabold tracking-tight text-[#0B1F3A]">Operator Registration</h1>
        <p className="text-sm sm:text-base text-slate-600">
          Register your bus, rail, ferry, or shuttle organisation to manage routes, publish official advisories, and connect authorised GPS feeds.
        </p>
      </div>

      <OperatorRegisterClient cities={catalog.cities} />
    </div>
  );
}
