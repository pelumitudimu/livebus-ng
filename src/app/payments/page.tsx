import React from 'react';
import type { Metadata } from 'next';
import { listPaymentProviders } from '@/lib/payments/providers';
import { getStore } from '@/lib/store';
import { PaymentsClient } from '@/components/payments/PaymentsClient';

export const metadata: Metadata = {
  title: 'Payments and Cowry',
  description: 'Check Cowry integration status, supported Nigerian payment rails, and idempotent payment request receipts.',
};

export default function PaymentsPage() {
  const store = getStore();
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="space-y-2 max-w-2xl">
        <span className="inline-flex items-center rounded-md bg-[#0B1F3A] px-2.5 py-1 text-[11px] font-semibold text-white uppercase tracking-wider">
          Extensible Transit Payments
        </span>
        <h1 className="text-3xl font-extrabold tracking-tight text-[#0B1F3A]">Payments &amp; Cowry</h1>
        <p className="text-sm sm:text-base text-slate-600">
          LiveBus NG uses a modular provider architecture designed for Cowry (Touch and Pay Technologies), Paystack, Flutterwave, and future Nigerian transport payment systems.
        </p>
      </div>

      <PaymentsClient
        providers={listPaymentProviders()}
        initialTransactions={store.transactions}
      />
    </div>
  );
}
