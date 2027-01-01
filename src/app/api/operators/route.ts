import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getStore } from '@/lib/store';
import { operatorRegistrationSchema } from '@/lib/validation';
import type { OperatorProfile } from '@/lib/types';

export async function GET() {
  const store = getStore();
  return NextResponse.json({ operators: store.operators, auditLogs: store.auditLogs.slice(0, 30) });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = operatorRegistrationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', issues: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const slug = `${d.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 32)}-${crypto.randomBytes(2).toString('hex')}`;
    const newOperator: OperatorProfile = {
      id: `op-${crypto.randomBytes(4).toString('hex')}`,
      cityId: d.cityId,
      slug,
      name: d.name.trim(),
      legalName: d.legalName.trim(),
      registrationNumber: d.registrationNumber?.trim() || undefined,
      contactEmail: d.contactEmail.trim(),
      contactPhone: d.contactPhone.trim(),
      website: d.website?.trim() || undefined,
      description: d.description.trim(),
      verificationStatus: 'pending', // Only admins can grant verified status
      gpsFeedEnabled: false,
      vehicleCount: 0,
      routeCount: 0,
      submittedAt: new Date().toISOString(),
    };

    const store = getStore();
    store.operators.unshift(newOperator);
    store.auditLogs.unshift({
      id: `aud-${crypto.randomBytes(4).toString('hex')}`,
      action: 'OPERATOR_REGISTERED',
      entityType: 'operator',
      entityId: newOperator.id,
      note: `${newOperator.name} submitted verification application.`,
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({ operator: newOperator }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }
}
