import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getStore } from '@/lib/store';

function timingSafeEqualHex(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Server-side payment webhook endpoint for Cowry (Touch and Pay), Paystack, and Flutterwave.
 * Strictly verifies cryptographic signatures before updating any transaction state.
 */
export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const cowrySig = req.headers.get('x-cowry-signature');
  const paystackSig = req.headers.get('x-paystack-signature');
  const flutterwaveHash = req.headers.get('verif-hash');

  if (cowrySig) {
    const secret = process.env.COWRY_WEBHOOK_SECRET;
    if (!secret) {
      return NextResponse.json(
        { error: 'Cowry webhook secret is not configured on this server.' },
        { status: 401 }
      );
    }
    const expected = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
    if (!timingSafeEqualHex(cowrySig, expected)) {
      return NextResponse.json({ error: 'Invalid Cowry webhook signature.' }, { status: 401 });
    }
  } else if (paystackSig) {
    const secret = process.env.PAYSTACK_SECRET_KEY;
    if (!secret) {
      return NextResponse.json(
        { error: 'Paystack secret key is not configured on this server.' },
        { status: 401 }
      );
    }
    const expected = crypto.createHmac('sha512', secret).update(rawBody).digest('hex');
    if (!timingSafeEqualHex(paystackSig, expected)) {
      return NextResponse.json({ error: 'Invalid Paystack webhook signature.' }, { status: 401 });
    }
  } else if (flutterwaveHash) {
    const secret = process.env.FLUTTERWAVE_WEBHOOK_HASH;
    if (!secret || !timingSafeEqualHex(flutterwaveHash, secret)) {
      return NextResponse.json({ error: 'Invalid Flutterwave webhook hash.' }, { status: 401 });
    }
  } else {
    return NextResponse.json(
      { error: 'Missing provider webhook signature header.' },
      { status: 401 }
    );
  }

  try {
    const payload = JSON.parse(rawBody);
    const reference = payload?.reference || payload?.data?.reference;
    if (!reference) {
      return NextResponse.json({ error: 'Webhook payload missing transaction reference.' }, { status: 400 });
    }

    const store = getStore();
    const tx = store.transactions.find((t) => t.reference === reference);
    if (!tx) {
      return NextResponse.json({ received: true, matched: false });
    }

    if (payload?.status === 'success' || payload?.event === 'charge.success') {
      tx.status = 'succeeded';
      tx.failureReason = undefined;
    } else if (payload?.status === 'failed' || payload?.event === 'charge.failed') {
      tx.status = 'failed';
      tx.failureReason = payload?.reason || 'Provider reported transaction failure.';
    }

    return NextResponse.json({ received: true, matched: true, status: tx.status });
  } catch {
    return NextResponse.json({ error: 'Invalid JSON webhook payload.' }, { status: 400 });
  }
}
