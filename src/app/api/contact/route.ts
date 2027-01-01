import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getStore } from '@/lib/store';
import { contactFormSchema } from '@/lib/validation';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = contactFormSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', issues: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const store = getStore();
    const msg = {
      id: `msg-${crypto.randomBytes(4).toString('hex')}`,
      ...parsed.data,
      createdAt: new Date().toISOString(),
    };
    store.contactMessages.unshift(msg);
    return NextResponse.json({ received: true, id: msg.id }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }
}
