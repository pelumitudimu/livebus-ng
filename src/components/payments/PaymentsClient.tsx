'use client';

import React, { useState } from 'react';
import {
  AlertTriangle,
  Copy,
  CreditCard,
  Lock,
  Receipt,
  RefreshCw,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { PaymentProviderInfo, PaymentTransaction } from '@/lib/types';
import { formatNgn, formatRelativeTime } from '@/lib/utils';

const PRESET_AMOUNTS = [500, 1000, 2000, 5000, 10000];

function makeIdempotencyKey(slug: string) {
  return `${slug}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function PaymentsClient({
  providers,
  initialTransactions,
}: {
  providers: PaymentProviderInfo[];
  initialTransactions: PaymentTransaction[];
}) {
  const [selectedSlug, setSelectedSlug] = useState('cowry');
  const [cardRef, setCardRef] = useState('');
  const [amount, setAmount] = useState('2000');
  const [idempotencyKey, setIdempotencyKey] = useState(() => makeIdempotencyKey('cowry'));
  const [loadingAction, setLoadingAction] = useState<'balance' | 'topup' | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [transactions, setTransactions] = useState<PaymentTransaction[]>(initialTransactions);
  const [selectedReceipt, setSelectedReceipt] = useState<PaymentTransaction | null>(null);
  const [copiedRef, setCopiedRef] = useState<string | null>(null);

  const activeProvider = providers.find((p) => p.slug === selectedSlug) ?? providers[0];

  function rotateKey(slug = selectedSlug) {
    setIdempotencyKey(makeIdempotencyKey(slug));
  }

  async function submitAction(type: 'balance_check' | 'card_topup') {
    if (selectedSlug === 'cowry' && cardRef.trim().length < 6) {
      setError('Enter your Cowry card serial / UID (at least 6 characters, no PIN or CVV).');
      return;
    }
    if (type === 'card_topup' && (Number(amount) < 100 || Number(amount) > 200000)) {
      setError('Top-up amount must be between ₦100 and ₦200,000.');
      return;
    }

    setLoadingAction(type === 'balance_check' ? 'balance' : 'topup');
    setNotice(null);
    setError(null);
    try {
      const res = await fetch('/api/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          providerSlug: selectedSlug,
          transactionType: type,
          maskedCardRef: cardRef.trim() || undefined,
          amountNgn: type === 'card_topup' ? Number(amount) : 0,
          idempotencyKey,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        const firstIssue =
          data?.issues && typeof data.issues === 'object'
            ? Object.values(data.issues).flat()[0]
            : null;
        setError(String(firstIssue || data.error || 'Request could not be processed.'));
      } else {
        if (!data.idempotentReplay) {
          setTransactions((prev) => [data.transaction, ...prev]);
        }
        setSelectedReceipt(data.transaction);
        setNotice(
          data.idempotentReplay
            ? 'Duplicate submission prevented safely using your idempotency key.'
            : data.result?.message || 'Request logged pending provider approval.'
        );
        rotateKey();
      }
    } catch {
      setError('Network error communicating with payments API.');
    } finally {
      setLoadingAction(null);
    }
  }

  async function copyText(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedRef(text);
      setTimeout(() => setCopiedRef(null), 2000);
    } catch {
      // ignore clipboard errors
    }
  }

  return (
    <div className="space-y-8">
      {/* Transport Wallet & Physical Cards Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-[#0B1F3A] text-white p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-300">
            <span className="font-semibold uppercase tracking-wider">LiveBus Transport Wallet</span>
            <span className="rounded bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-orange-300">
              RAIL PENDING
            </span>
          </div>
          <p className="text-2xl font-extrabold tracking-tight">₦0.00</p>
          <p className="text-xs text-slate-300">
            Wallet-to-wallet transfers &amp; instant top-ups activate once Paystack/Flutterwave settlement keys are configured.
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="font-semibold uppercase tracking-wider">Linked Transport Cards</span>
            <span className="rounded bg-amber-100 text-amber-900 px-2 py-0.5 text-[10px] font-semibold">
              COWRY API PENDING
            </span>
          </div>
          <p className="text-2xl font-extrabold text-[#0B1F3A]">0 Verified</p>
          <p className="text-xs text-slate-600">
            Link multiple Cowry or agency cards below once Touch and Pay partner API access is approved.
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="font-semibold uppercase tracking-wider">Emergency Transport Assist</span>
            <span className="rounded bg-slate-100 text-slate-700 px-2 py-0.5 text-[10px] font-semibold">
              PLANNED
            </span>
          </div>
          <p className="text-sm font-bold text-[#0B1F3A] pt-1">Commuter Micro-Float</p>
          <p className="text-xs text-slate-600">
            Future verified-commuter emergency fare cover for stranded riders, repaid automatically on next wallet top-up.
          </p>
        </div>
      </div>

      {/* Explicit Approval & Security Banner */}
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
        <div className="space-y-1 text-sm text-amber-950">
          <p className="font-bold">Provider approval required before live Cowry transactions</p>
          <p className="text-amber-900">
            Live Cowry card balance checks and top-ups require authorised API access from <strong>Touch and Pay Technologies</strong>. LiveBus NG <strong>never fabricates balances</strong>, <strong>never pretends a top-up succeeded</strong>, and <strong>never stores card PINs or banking passwords</strong>.
          </p>
        </div>
      </div>

      {/* Provider Selector & Action Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 space-y-5 shadow-sm">
          <div className="flex flex-wrap gap-2">
            {providers.map((p) => (
              <button
                key={p.slug}
                type="button"
                id={`provider-tab-${p.slug}`}
                onClick={() => {
                  setSelectedSlug(p.slug);
                  setNotice(null);
                  setError(null);
                  rotateKey(p.slug);
                }}
                className={`px-3.5 py-2 rounded-lg text-sm font-semibold border transition-colors cursor-pointer ${
                  selectedSlug === p.slug
                    ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {p.slug === 'cowry' ? 'Cowry Card' : p.name}
              </button>
            ))}
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-[#0B1F3A]">{activeProvider.name}</h2>
              <span className="inline-flex items-center rounded-md bg-amber-100 text-amber-900 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide">
                {activeProvider.status.replace('_', ' ')}
              </span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">{activeProvider.integrationNotes}</p>
            <div className="pt-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                Required to activate live mode:
              </p>
              <ul className="list-disc pl-5 text-xs text-slate-600 space-y-0.5">
                {activeProvider.missingRequirements.map((req) => (
                  <li key={req}>{req}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="space-y-4">
            <label className="block">
              <span className="block text-xs font-semibold text-slate-700 mb-1">
                Cowry Card Serial / Account ID (masked automatically — NEVER enter PIN or CVV)
              </span>
              <div className="relative">
                <CreditCard className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="cowry-card-ref"
                  type="text"
                  value={cardRef}
                  onChange={(e) => {
                    setCardRef(e.target.value);
                    rotateKey();
                  }}
                  placeholder="e.g. CWR-1234-5678"
                  className="w-full rounded-lg border border-slate-200 pl-9 pr-3 py-2.5 text-sm font-mono"
                />
              </div>
            </label>

            <div className="space-y-2">
              <label className="block">
                <span className="block text-xs font-semibold text-slate-700 mb-1">
                  Top-Up Amount (NGN, ₦100 – ₦200,000)
                </span>
                <input
                  id="topup-amount"
                  type="number"
                  min={100}
                  max={200000}
                  value={amount}
                  onChange={(e) => {
                    setAmount(e.target.value);
                    rotateKey();
                  }}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-semibold text-[#0B1F3A]"
                />
              </label>
              <div className="flex flex-wrap gap-1.5">
                {PRESET_AMOUNTS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setAmount(String(preset));
                      rotateKey();
                    }}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold border transition-colors cursor-pointer ${
                      Number(amount) === preset
                        ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {formatNgn(preset)}
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
                {error}
              </div>
            )}
            {notice && (
              <div className="rounded-lg border border-blue-200 bg-blue-50 px-3.5 py-2.5 text-xs text-blue-900">
                {notice}
              </div>
            )}

            <div className="flex flex-wrap gap-3">
              {activeProvider.supportsBalanceCheck && (
                <button
                  type="button"
                  id="btn-check-balance"
                  disabled={loadingAction !== null}
                  onClick={() => submitAction('balance_check')}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#0B1F3A] text-[#0B1F3A] hover:bg-slate-50 px-4 py-2.5 text-sm font-semibold disabled:opacity-60 cursor-pointer"
                >
                  <RefreshCw className={`w-4 h-4 ${loadingAction === 'balance' ? 'animate-spin' : ''}`} />
                  Test Balance Check Adapter
                </button>
              )}
              <button
                type="button"
                id="btn-request-topup"
                disabled={loadingAction !== null}
                onClick={() => submitAction('card_topup')}
                className="inline-flex items-center gap-2 rounded-lg bg-[#EA580C] hover:bg-[#C2410C] text-white px-4 py-2.5 text-sm font-semibold disabled:opacity-60 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                Log Idempotent Top-Up Request
              </button>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-500">
            <Lock className="w-3.5 h-3.5 shrink-0" />
            All requests carry server-generated references, idempotency keys, and masked card identifiers.
          </div>
        </div>

        {/* Transaction / Audit History & Receipt */}
        <aside className="lg:col-span-5 space-y-5">
          {selectedReceipt && (
            <div className="bg-[#0B1F3A] text-white rounded-2xl p-5 space-y-3 shadow-md">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-orange-300">
                  Transaction Receipt
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedReceipt(null)}
                  className="text-slate-300 hover:text-white cursor-pointer"
                  aria-label="Close receipt"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-sm font-bold">{selectedReceipt.reference}</span>
                <button
                  type="button"
                  onClick={() => copyText(selectedReceipt.reference)}
                  className="inline-flex items-center gap-1 rounded bg-white/10 hover:bg-white/20 px-2 py-1 text-[11px] font-medium cursor-pointer"
                >
                  <Copy className="w-3 h-3" />
                  {copiedRef === selectedReceipt.reference ? 'Copied' : 'Copy'}
                </button>
              </div>
              <dl className="grid grid-cols-2 gap-2 text-xs border-t border-white/10 pt-3">
                <div>
                  <dt className="text-slate-400">Provider</dt>
                  <dd className="font-semibold">{selectedReceipt.providerName}</dd>
                </div>
                <div>
                  <dt className="text-slate-400">Status</dt>
                  <dd className="font-semibold uppercase text-amber-300">
                    {selectedReceipt.status.replace('_', ' ')}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-400">Amount</dt>
                  <dd className="font-semibold">
                    {selectedReceipt.amountNgn > 0 ? formatNgn(selectedReceipt.amountNgn) : 'Balance Lookup'}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-400">Masked Card</dt>
                  <dd className="font-mono">{selectedReceipt.maskedCardRef ?? 'N/A'}</dd>
                </div>
              </dl>
              <p className="text-[11px] text-slate-300 bg-white/5 rounded-lg p-2.5 leading-relaxed">
                No funds were debited and no Cowry value was credited. This receipt records an idempotent pre-integration request.
              </p>
            </div>
          )}

          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#0B1F3A] flex items-center gap-2">
                <Receipt className="w-4 h-4 text-[#EA580C]" />
                Request &amp; Receipt Log
              </h2>
              <span className="text-xs text-slate-500">{transactions.length} records</span>
            </div>

            {transactions.length === 0 ? (
              <p className="text-sm text-slate-500 py-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200">
                No payment requests yet. Enter a Cowry card serial to test the idempotent adapter.
              </p>
            ) : (
              <div className="space-y-3">
                {transactions.map((tx) => (
                  <button
                    key={tx.id}
                    type="button"
                    onClick={() => setSelectedReceipt(tx)}
                    className="w-full text-left rounded-xl border border-slate-200 bg-slate-50 hover:border-[#EA580C]/60 p-3.5 space-y-1.5 text-xs transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-bold text-[#0B1F3A]">{tx.reference}</span>
                      <span className="rounded bg-amber-100 text-amber-900 px-2 py-0.5 font-semibold uppercase text-[10px]">
                        {tx.status.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="text-slate-700 font-medium">
                      {tx.providerName} · {tx.transactionType.replace('_', ' ')}
                      {tx.amountNgn > 0 ? ` · ${formatNgn(tx.amountNgn)}` : ''}
                    </p>
                    {tx.maskedCardRef && (
                      <p className="font-mono text-slate-500">Card: {tx.maskedCardRef}</p>
                    )}
                    <p className="text-slate-400 pt-0.5">
                      {formatRelativeTime(tx.createdAt)} · Click to view receipt
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
