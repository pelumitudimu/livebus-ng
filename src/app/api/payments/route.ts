import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import {
  generatePaymentReference,
  getPaymentAdapter,
  listPaymentProviders,
  maskCardIdentifier,
} from '@/lib/payments/providers';
import { getStore } from '@/lib/store';
import { paymentRequestSchema } from '@/lib/validation';
import type { PaymentTransaction } from '@/lib/types';

export async function GET() {
  const store = getStore();
  return NextResponse.json({
    providers: listPaymentProviders(),
    transactions: store.transactions,
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = paymentRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', issues: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const store = getStore();

    // Idempotency check
    const existing = store.transactions.find((t) => t.idempotencyKey === d.idempotencyKey);
    if (existing) {
      return NextResponse.json({
        transaction: existing,
        idempotentReplay: true,
        message: 'Duplicate request ignored via idempotency key.',
      });
    }

    const adapter = getPaymentAdapter(d.providerSlug);
    if (!adapter) {
      return NextResponse.json({ error: 'Unsupported payment provider.' }, { status: 400 });
    }

    const maskedRef = maskCardIdentifier(d.maskedCardRef);
    const reference = generatePaymentReference(d.providerSlug === 'cowry' ? 'CWR' : 'PAY');

    if (d.transactionType === 'balance_check') {
      const balanceResult = await adapter.checkBalance(maskedRef ?? 'UNKNOWN');
      const tx: PaymentTransaction = {
        id: `tx-${crypto.randomBytes(4).toString('hex')}`,
        reference,
        idempotencyKey: d.idempotencyKey,
        providerSlug: adapter.slug,
        providerName: adapter.getProviderInfo().name,
        transactionType: 'balance_check',
        amountNgn: 0,
        currency: 'NGN',
        status: balanceResult.requiresApproval ? 'requires_approval' : 'pending_provider',
        maskedCardRef: maskedRef,
        failureReason: balanceResult.requiresApproval ? balanceResult.message : undefined,
        createdAt: new Date().toISOString(),
        isDemoMode: !adapter.isConfigured(),
      };
      store.transactions.unshift(tx);
      return NextResponse.json({ transaction: tx, result: balanceResult }, { status: 202 });
    }

    if (d.amountNgn < 100) {
      return NextResponse.json(
        { error: 'Minimum top-up request amount is ₦100.' },
        { status: 400 }
      );
    }

    const topupResult = await adapter.initiateTopup({
      reference,
      amountNgn: d.amountNgn,
      maskedCardRef: maskedRef,
      idempotencyKey: d.idempotencyKey,
    });

    const tx: PaymentTransaction = {
      id: `tx-${crypto.randomBytes(4).toString('hex')}`,
      reference,
      idempotencyKey: d.idempotencyKey,
      providerSlug: adapter.slug,
      providerName: adapter.getProviderInfo().name,
      transactionType: 'card_topup',
      amountNgn: d.amountNgn,
      currency: 'NGN',
      status: topupResult.status,
      maskedCardRef: maskedRef,
      failureReason: topupResult.requiresApproval ? topupResult.message : undefined,
      createdAt: new Date().toISOString(),
      isDemoMode: !adapter.isConfigured(),
    };
    store.transactions.unshift(tx);

    return NextResponse.json({ transaction: tx, result: topupResult }, { status: 202 });
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }
}
