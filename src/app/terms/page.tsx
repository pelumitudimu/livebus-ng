import React from 'react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms and Conditions',
  description: 'Terms of use for LiveBus NG transit information, community reports, operator portals, and payment integrations.',
};

export default function TermsPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
      <h1 className="text-3xl font-extrabold tracking-tight text-[#0B1F3A]">Terms &amp; Conditions</h1>
      <p className="text-xs text-slate-500">Effective Date: December 2026 · Draft baseline — review with qualified legal counsel prior to production launch.</p>

      <div className="space-y-5 text-sm text-slate-700 leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#0B1F3A]">1. Transit Information Accuracy</h2>
          <p>
            LiveBus NG distinguishes between Live GPS feeds, Scheduled references, Estimated durations/fares, and Passenger Reported updates. Always confirm departures, safety conditions, and exact fares directly with authorised operators or terminal staff.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#0B1F3A]">2. Community Reporting Rules</h2>
          <p>
            Submissions must be factual, respectful, and relevant to public transportation. Misleading, abusive, or spam reports may be flagged or removed by moderators.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#0B1F3A]">3. Operator Verification</h2>
          <p>
            Only transport organisations verified by LiveBus NG administrators receive verified status and access to authorised GPS telemetry API keys.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#0B1F3A]">4. Payments &amp; External Providers</h2>
          <p>
            Live top-ups and Cowry card balance checks are only executed once formal partner integration with Touch and Pay Technologies or other authorised payment rails is active. Requests marked &ldquo;Requires Approval&rdquo; do not represent completed charges or credits.
          </p>
        </section>
      </div>
    </div>
  );
}
