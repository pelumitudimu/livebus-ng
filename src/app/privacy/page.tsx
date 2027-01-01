import React from 'react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'How LiveBus NG handles commuter data, optional location reports, payment references, and security.',
};

export default function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
      <h1 className="text-3xl font-extrabold tracking-tight text-[#0B1F3A]">Privacy Policy</h1>
      <p className="text-xs text-slate-500">Effective Date: December 2026 · Draft baseline — review with Nigerian legal counsel (NDPA 2023) before commercial launch.</p>

      <div className="space-y-5 text-sm text-slate-700 leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#0B1F3A]">1. Data We Collect</h2>
          <p>
            Commuters may browse routes, tracking maps, and submit anonymous passenger reports without creating an account. Optional account profiles store only basic details (name, email, preferred city) via Supabase Authentication.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#0B1F3A]">2. Payment &amp; Card Safety</h2>
          <p>
            LiveBus NG <strong>never collects or stores</strong> banking passwords, ATM/card PINs, or CVV numbers. Only tokenized or masked references (such as the last 4 characters) and transaction audit references are stored server-side.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#0B1F3A]">3. Abuse Prevention</h2>
          <p>
            Anonymous passenger reports may use salted, hashed request identifiers solely for spam prevention and rate limiting — raw IP addresses are not stored in public report records.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#0B1F3A]">4. Maps &amp; Third-Party Services</h2>
          <p>
            Tracking maps load tiles from OpenStreetMap contributors. Future payment integrations (Cowry / Touch and Pay Technologies, Paystack, Flutterwave) operate under their own regulated privacy terms when enabled.
          </p>
        </section>
      </div>
    </div>
  );
}
