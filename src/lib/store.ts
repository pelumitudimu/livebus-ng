import type {
  OperatorProfile,
  PassengerReport,
  PaymentTransaction,
  ServiceUpdate,
  VehiclePosition,
} from './types';
import {
  DEMO_CITIES,
  DEMO_MODES,
  DEMO_OPERATORS,
  DEMO_REPORTS,
  DEMO_ROUTES,
  DEMO_SERVICE_UPDATES,
  DEMO_STOPS,
  INTEGRATION_FEEDS,
  PAYMENT_PROVIDERS,
} from './demo-data';

/**
 * In-memory mutable development store so API routes work interactively out of
 * the box when Supabase env vars are not yet configured.
 * Persists across requests in the same Node server process.
 */
interface MemoryStore {
  reports: PassengerReport[];
  operators: OperatorProfile[];
  serviceUpdates: ServiceUpdate[];
  vehiclePositions: VehiclePosition[];
  transactions: PaymentTransaction[];
  contactMessages: {
    id: string;
    name: string;
    email: string;
    topic: string;
    message: string;
    createdAt: string;
  }[];
  auditLogs: {
    id: string;
    action: string;
    entityType: string;
    entityId: string;
    note: string;
    createdAt: string;
  }[];
}

const globalForStore = globalThis as unknown as { __livebusStore?: MemoryStore };

export function getStore(): MemoryStore {
  if (!globalForStore.__livebusStore) {
    globalForStore.__livebusStore = {
      reports: [...DEMO_REPORTS],
      operators: [...DEMO_OPERATORS],
      serviceUpdates: [...DEMO_SERVICE_UPDATES],
      vehiclePositions: [], // Intentionally empty — NO fabricated live GPS positions!
      transactions: [],
      contactMessages: [],
      auditLogs: [
        {
          id: 'aud-init',
          action: 'SYSTEM_INIT',
          entityType: 'platform',
          entityId: 'livebus-ng',
          note: 'Initialized in DEMO reference mode (no external operator GPS or Cowry credentials configured).',
          createdAt: new Date().toISOString(),
        },
      ],
    };
  }
  return globalForStore.__livebusStore;
}

export const catalog = {
  cities: DEMO_CITIES,
  modes: DEMO_MODES,
  stops: DEMO_STOPS,
  routes: DEMO_ROUTES,
  providers: PAYMENT_PROVIDERS,
  integrations: INTEGRATION_FEEDS,
};
