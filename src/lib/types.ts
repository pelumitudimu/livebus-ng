export type UserRole =
  | 'commuter'
  | 'operator_member'
  | 'operator_admin'
  | 'moderator'
  | 'admin';

export type TransportGroup = 'bus' | 'rail' | 'water' | 'other';

export type DataSourceType =
  | 'live_gps'
  | 'estimated'
  | 'scheduled'
  | 'passenger_reported'
  | 'corroborated'
  | 'operator_verified'
  | 'stale'
  | 'demo_placeholder';

export type VerificationStatus =
  | 'pending'
  | 'under_review'
  | 'verified'
  | 'rejected'
  | 'suspended';

export type ReportStatus =
  | 'pending'
  | 'community_reported'
  | 'corroborated'
  | 'operator_verified'
  | 'stale'
  | 'removed';

export type UpdateSeverity =
  | 'info'
  | 'advisory'
  | 'minor_delay'
  | 'major_delay'
  | 'disruption'
  | 'service_restored';

export type ProviderStatus =
  | 'active'
  | 'sandbox'
  | 'approval_required'
  | 'disabled';

export type PaymentStatus =
  | 'initiated'
  | 'pending_provider'
  | 'requires_approval'
  | 'succeeded'
  | 'failed'
  | 'reversed';

export interface City {
  id: string;
  slug: string;
  name: string;
  state: string;
  country: string;
  centerLat: number;
  centerLng: number;
  defaultZoom: number;
  status: 'active' | 'beta' | 'planned' | 'paused';
  isDefault: boolean;
}

export interface TransportMode {
  id: string;
  slug: string;
  name: string;
  category: TransportGroup;
  description: string;
  iconName: string;
  brandColor: string;
  isActive: boolean;
}

export interface Stop {
  id: string;
  cityId: string;
  code: string;
  name: string;
  area: string;
  stopType:
    | 'bus_stop'
    | 'brt_terminal'
    | 'rail_station'
    | 'jetty'
    | 'motor_park'
    | 'interchange'
    | 'other';
  lat: number;
  lng: number;
  isInterchange: boolean;
  dataSource: DataSourceType;
}

export interface RouteStopRef {
  stopId: string;
  sequence: number;
  offsetMinutesFromStart: number | null;
  fareFromOriginNgn: number | null;
}

export interface TransitRoute {
  id: string;
  cityId: string;
  operatorId: string | null;
  modeId: string;
  modeSlug: string;
  modeCategory: TransportGroup;
  code: string;
  name: string;
  originLabel: string;
  destinationLabel: string;
  directionLabel: string;
  colorHex: string;
  distanceKm: number | null;
  typicalDurationMin: number | null;
  fareMinNgn: number | null;
  fareMaxNgn: number | null;
  fareSource: DataSourceType;
  fareUpdatedAt: string | null;
  polyline: [number, number][];
  stops: RouteStopRef[];
  schedule: {
    firstDeparture: string;
    lastDeparture: string;
    headwayPeakMin: number | null;
    headwayOffpeakMin: number | null;
    dayType: 'weekday' | 'daily';
  } | null;
  dataSource: DataSourceType;
  isActive: boolean;
}

export interface VehiclePosition {
  id: string;
  vehicleId: string;
  fleetNumber: string;
  routeId: string;
  routeCode: string;
  modeCategory: TransportGroup;
  operatorName: string;
  cityId: string;
  lat: number;
  lng: number;
  heading: number | null;
  speedKmh: number | null;
  direction: string;
  positionSource: DataSourceType;
  recordedAt: string;
  note?: string;
}

export interface OperatorProfile {
  id: string;
  cityId: string;
  slug: string;
  name: string;
  legalName: string;
  registrationNumber?: string;
  contactEmail: string;
  contactPhone: string;
  website?: string;
  description: string;
  verificationStatus: VerificationStatus;
  gpsFeedEnabled: boolean;
  vehicleCount: number;
  routeCount: number;
  submittedAt: string;
}

export interface ServiceUpdate {
  id: string;
  cityId: string;
  operatorName: string;
  routeCode?: string;
  modeCategory?: TransportGroup;
  title: string;
  body: string;
  severity: UpdateSeverity;
  verificationStatus: ReportStatus;
  startsAt: string;
  expiresAt?: string;
}

export interface PassengerReport {
  id: string;
  cityId: string;
  modeId: string;
  modeName: string;
  modeCategory: TransportGroup;
  routeCode?: string;
  locationLabel: string;
  vehicleAvailability: 'plenty' | 'normal' | 'few' | 'none' | 'unknown';
  queueLength: 'short' | 'moderate' | 'long' | 'severe' | 'unknown';
  reportedFareNgn: number | null;
  delayStatus: 'on_time' | 'minor_delay' | 'major_delay' | 'suspended' | 'unknown';
  disruptionFlag: boolean;
  details: string;
  verificationStatus: ReportStatus;
  corroborationCount: number;
  reporterAlias: string;
  createdAt: string;
  expiresAt: string;
}

export interface PaymentProviderInfo {
  id: string;
  slug: string;
  name: string;
  providerType: 'transit_card' | 'payment_rail' | 'wallet' | 'agency_direct';
  status: ProviderStatus;
  supportsBalanceCheck: boolean;
  supportsTopup: boolean;
  supportsRefunds: boolean;
  apiDocsUrl: string;
  integrationNotes: string;
  missingRequirements: string[];
}

export interface PaymentTransaction {
  id: string;
  reference: string;
  idempotencyKey: string;
  providerSlug: string;
  providerName: string;
  transactionType: 'card_topup' | 'balance_check' | 'fare_payment' | 'refund';
  amountNgn: number;
  currency: 'NGN';
  status: PaymentStatus;
  maskedCardRef?: string;
  failureReason?: string;
  createdAt: string;
  isDemoMode: boolean;
}

export interface JourneyLeg {
  route: TransitRoute;
  fromStop: Stop;
  toStop: Stop;
  estimatedMinutes: number | null;
  fareEstimateNgn: { min: number; max: number } | null;
  fareSource: DataSourceType;
  disruptions: ServiceUpdate[];
}

export interface JourneyOption {
  id: string;
  type: 'direct' | 'transfer';
  legs: JourneyLeg[];
  interchangeStop?: Stop;
  walkingNote?: string;
  totalEstimatedMinutes: number | null;
  totalFareNgn: { min: number; max: number } | null;
  dataConfidence: 'scheduled' | 'estimated' | 'partial';
}

export interface IntegrationFeedStatus {
  id: string;
  name: string;
  agency: string;
  category: 'bus' | 'rail' | 'water' | 'payments' | 'maps';
  status: 'connected' | 'approval_required' | 'demo_only' | 'planned';
  details: string;
  requiredAction: string;
}
