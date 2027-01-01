import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Clock, CreditCard, Lock, ShieldCheck } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Payments and Cowry — Coming Soon',
  description: 'Cowry card top-ups, Transport Wallet, and Nigerian transit payment integrations are coming soon to LiveBus NG.',
};

export default function PaymentsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
      <div className="space-y-3">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 border border-orange-200 px-3 py-1 text-xs font-semibold text-[#EA580C] uppercase tracking-wider">
          <Clock className="w-3.5 h-3.5" />
          Coming Soon
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0B1F3A]">
          Payments &amp; Cowry
        </h1>
        <p className="text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
          We are working with authorised Nigerian transport payment partners to bring secure Cowry card balance checks, instant top-ups, and the LiveBus Transport Wallet to this page.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-2.5">
          <CreditCard className="w-5 h-5 text-[#EA580C]" />
          <h2 className="text-base font-bold text-[#0B1F3A]">Cowry Card Integration</h2>
          <p className="text-sm text-slate-600">
            Balance enquiries, top-up receipts, and multi-card linking are being prepared pending official Touch and Pay Technologies API approval.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-2.5">
          <ShieldCheck className="w-5 h-5 text-[#0B1F3A]" />
          <h2 className="text-base font-bold text-[#0B1F3A]">LiveBus Transport Wallet</h2>
          <p className="text-sm text-slate-600">
            Wallet funding, wallet-to-wallet transfers, and Paystack/Flutterwave settlement rails will launch once merchant verification is complete.
          </p>
        </div>
      </div>

      <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 flex items-center gap-3 text-xs text-slate-600">
        <Lock className="w-4 h-4 text-[#0B1F3A] shrink-0" />
        <span>
          LiveBus NG never simulates payments or stores card PINs or banking passwords.
        </span>
      </div>

      <div>
        <Link
          href="/routes"
          className="inline-flex items-center justify-center rounded-lg bg-[#0B1F3A] hover:bg-[#122E54] text-white px-5 py-2.5 text-sm font-semibold transition-colors"
        >
          Explore Routes &amp; Tracking Maps →
        </Link>
      </div>
    </div>
  );
}
