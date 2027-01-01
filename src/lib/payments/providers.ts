import crypto from 'node:crypto';
import type { PaymentProviderInfo, PaymentTransaction } from '../types';
import { PAYMENT_PROVIDERS } from '../demo-data';

export interface ProviderBalanceResult {
  supported: boolean;
  requiresApproval: boolean;
  balanceNgn: number | null;
  currency: 'NGN';
  message: string;
}

export interface ProviderTopupResult {
  requiresApproval: boolean;
  status: PaymentTransaction['status'];
  providerReference: string | null;
  message: string;
}

export interface TransitPaymentAdapter {
  readonly slug: string;
  isConfigured(): boolean;
  getProviderInfo(): PaymentProviderInfo;
  checkBalance(maskedCardRef: string): Promise<ProviderBalanceResult>;
  initiateTopup(params: {
    reference: string;
    amountNgn: number;
    maskedCardRef?: string;
    idempotencyKey: string;
  }): Promise<ProviderTopupResult>;
}

/**
 * Cowry adapter (Touch and Pay Technologies).
 * Strict safety guarantee: NEVER fakes a balance or successful top-up when
 * authorised API credentials are absent.
 */
class CowryAdapter implements TransitPaymentAdapter {
  readonly slug = 'cowry';

  isConfigured(): boolean {
    return Boolean(
      process.env.COWRY_API_BASE_URL &&
        process.env.COWRY_API_KEY &&
        process.env.COWRY_API_SECRET
    );
  }

  getProviderInfo(): PaymentProviderInfo {
    const base = PAYMENT_PROVIDERS.find((p) => p.slug === 'cowry')!;
    return {
      ...base,
      status: this.isConfigured() ? 'active' : 'approval_required',
    };
  }

  async checkBalance(maskedCardRef: string): Promise<ProviderBalanceResult> {
    if (!this.isConfigured()) {
      return {
        supported: true,
        requiresApproval: true,
        balanceNgn: null,
        currency: 'NGN',
        message: `Live Cowry balance lookup for "${maskedCardRef}" requires authorised API credentials from Touch and Pay Technologies. No balance has been fabricated.`,
      };
    }

    // Production integration point:
    // Perform signed server-to-server call using process.env.COWRY_API_BASE_URL
    return {
      supported: true,
      requiresApproval: true,
      balanceNgn: null,
      currency: 'NGN',
      message: 'Cowry endpoint configured but live partner response handler must be mapped to the approved Touch and Pay API specification.',
    };
  }

  async initiateTopup(params: {
    reference: string;
    amountNgn: number;
    maskedCardRef?: string;
    idempotencyKey: string;
  }): Promise<ProviderTopupResult> {
    if (!this.isConfigured()) {
      return {
        requiresApproval: true,
        status: 'requires_approval',
        providerReference: null,
        message: `Top-up request ${params.reference} logged as pending provider approval. No money was charged and no Cowry credit was issued because Touch and Pay API access is not configured.`,
      };
    }

    return {
      requiresApproval: true,
      status: 'pending_provider',
      providerReference: null,
      message: 'Provider credentials detected. Connect the signed Touch and Pay top-up endpoint and webhook handler before enabling live charges.',
    };
  }
}

class GenericRailAdapter implements TransitPaymentAdapter {
  constructor(
    public readonly slug: 'paystack' | 'flutterwave',
    private readonly secretEnvVar: string
  ) {}

  isConfigured(): boolean {
    return Boolean(process.env[this.secretEnvVar]);
  }

  getProviderInfo(): PaymentProviderInfo {
    const base = PAYMENT_PROVIDERS.find((p) => p.slug === this.slug)!;
    return {
      ...base,
      status: this.isConfigured() ? 'sandbox' : 'approval_required',
    };
  }

  async checkBalance(): Promise<ProviderBalanceResult> {
    return {
      supported: false,
      requiresApproval: !this.isConfigured(),
      balanceNgn: null,
      currency: 'NGN',
      message: `${this.slug} is a payment settlement rail and does not store Cowry card balances directly.`,
    };
  }

  async initiateTopup(params: {
    reference: string;
    amountNgn: number;
    idempotencyKey: string;
  }): Promise<ProviderTopupResult> {
    if (!this.isConfigured()) {
      return {
        requiresApproval: true,
        status: 'requires_approval',
        providerReference: null,
        message: `${this.slug} merchant credentials (${this.secretEnvVar}) are not configured. Request ${params.reference} was safely recorded without charging.`,
      };
    }
    return {
      requiresApproval: false,
      status: 'pending_provider',
      providerReference: null,
      message: `Ready to initialize server-side ${this.slug} checkout session after webhook verification is connected.`,
    };
  }
}

const adapters: Record<string, TransitPaymentAdapter> = {
  cowry: new CowryAdapter(),
  paystack: new GenericRailAdapter('paystack', 'PAYSTACK_SECRET_KEY'),
  flutterwave: new GenericRailAdapter('flutterwave', 'FLUTTERWAVE_SECRET_KEY'),
};

export function getPaymentAdapter(slug: string): TransitPaymentAdapter | null {
  return adapters[slug] ?? null;
}

export function listPaymentProviders(): PaymentProviderInfo[] {
  return Object.values(adapters).map((a) => a.getProviderInfo());
}

export function generatePaymentReference(prefix = 'LBN'): string {
  const random = crypto.randomBytes(4).toString('hex').toUpperCase();
  const stamp = new Date().toISOString().slice(0, 10).replaceAll('-', '');
  return `${prefix}-${stamp}-${random}`;
}

export function maskCardIdentifier(raw?: string): string | undefined {
  if (!raw) return undefined;
  const cleaned = raw.replace(/\s+/g, '');
  if (cleaned.length <= 4) return `****${cleaned}`;
  return `${'*'.repeat(Math.max(4, cleaned.length - 4))}${cleaned.slice(-4)}`;
}
