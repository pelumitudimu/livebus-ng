import { z } from 'zod';

export const passengerReportSchema = z.object({
  cityId: z.string().min(1),
  modeId: z.string().min(1),
  routeCode: z.string().max(40).optional().or(z.literal('')),
  locationLabel: z.string().min(3, 'Enter a stop, route, or terminal name').max(120),
  vehicleAvailability: z.enum(['plenty', 'normal', 'few', 'none', 'unknown']),
  queueLength: z.enum(['short', 'moderate', 'long', 'severe', 'unknown']),
  reportedFareNgn: z
    .union([z.number().min(50).max(200000), z.null(), z.nan()])
    .optional()
    .transform((v) => (typeof v === 'number' && Number.isFinite(v) ? v : null)),
  delayStatus: z.enum(['on_time', 'minor_delay', 'major_delay', 'suspended', 'unknown']),
  disruptionFlag: z.boolean().default(false),
  details: z.string().min(8, 'Share a short helpful description (at least 8 characters)').max(600),
  reporterAlias: z.string().max(50).optional().or(z.literal('')),
  // Honeypot field for simple spam prevention
  website: z.string().max(0).optional(),
});

export const operatorRegistrationSchema = z.object({
  cityId: z.string().min(1),
  name: z.string().min(2, 'Organisation name is required').max(120),
  legalName: z.string().min(2, 'Registered legal name is required').max(160),
  registrationNumber: z.string().max(60).optional().or(z.literal('')),
  contactEmail: z.string().email('Valid email is required'),
  contactPhone: z.string().min(7, 'Valid phone number is required').max(24),
  website: z.string().url('Enter a valid URL starting with https://').optional().or(z.literal('')),
  description: z.string().min(15, 'Briefly describe your routes and fleet').max(600),
});

export const serviceUpdateSchema = z.object({
  cityId: z.string().min(1),
  operatorName: z.string().min(2).max(100),
  routeCode: z.string().max(40).optional().or(z.literal('')),
  modeCategory: z.enum(['bus', 'rail', 'water', 'other']).optional(),
  title: z.string().min(5).max(140),
  body: z.string().min(10).max(1000),
  severity: z.enum(['info', 'advisory', 'minor_delay', 'major_delay', 'disruption', 'service_restored']),
});

export const paymentRequestSchema = z
  .object({
    providerSlug: z.enum(['cowry', 'paystack', 'flutterwave']),
    transactionType: z.enum(['balance_check', 'card_topup']),
    maskedCardRef: z
      .string()
      .trim()
      .regex(/^[A-Za-z0-9\-\s]{6,24}$/, 'Enter a valid card serial (6–24 characters, no PIN or CVV)')
      .optional()
      .or(z.literal('')),
    amountNgn: z.number().min(0).max(200000).default(0),
    idempotencyKey: z.string().min(8).max(100),
  })
  .superRefine((data, ctx) => {
    if (data.providerSlug === 'cowry' && (!data.maskedCardRef || data.maskedCardRef.trim().length < 6)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['maskedCardRef'],
        message: 'A Cowry card serial / UID (at least 6 characters) is required.',
      });
    }
    if (data.transactionType === 'card_topup' && data.amountNgn < 100) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['amountNgn'],
        message: 'Minimum top-up amount is ₦100.',
      });
    }
  });

export const telemetryIngestSchema = z.object({
  vehicleId: z.string().min(1).max(80),
  routeCode: z.string().min(1).max(40),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  heading: z.number().min(0).max(360).nullable().optional(),
  speedKmh: z.number().min(0).max(200).nullable().optional(),
  direction: z.string().max(80).optional(),
  recordedAt: z.string().datetime().optional(),
});

export const contactFormSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  topic: z.enum(['general', 'operator_onboarding', 'api_partnership', 'cowry_integration', 'report_issue']),
  message: z.string().min(10).max(1500),
});
