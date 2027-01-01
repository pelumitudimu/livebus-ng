-- =============================================================================
-- LiveBus NG — Initial PostgreSQL / Supabase Schema
-- Migration: 0001_initial_schema.sql
-- Supports multi-city Nigerian multimodal public transit, operator portals,
-- verified/community reporting, telemetry GPS ingest, and extensible payments.
-- =============================================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Helper trigger for automatic updated_at timestamps
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- =============================================================================
-- 1. ENUMS
-- =============================================================================
CREATE TYPE public.user_role AS ENUM ('commuter', 'operator_member', 'operator_admin', 'moderator', 'admin');
CREATE TYPE public.verification_status AS ENUM ('pending', 'under_review', 'verified', 'rejected', 'suspended');
CREATE TYPE public.transport_group AS ENUM ('bus', 'rail', 'water', 'other');
CREATE TYPE public.data_source_type AS ENUM ('live_gps', 'estimated', 'scheduled', 'passenger_reported', 'corroborated', 'operator_verified', 'stale', 'demo_placeholder');
CREATE TYPE public.report_status AS ENUM ('pending', 'community_reported', 'corroborated', 'operator_verified', 'stale', 'removed');
CREATE TYPE public.update_severity AS ENUM ('info', 'advisory', 'minor_delay', 'major_delay', 'disruption', 'service_restored');
CREATE TYPE public.payment_status AS ENUM ('initiated', 'pending_provider', 'requires_approval', 'succeeded', 'failed', 'reversed');
CREATE TYPE public.provider_status AS ENUM ('active', 'sandbox', 'approval_required', 'disabled');

-- =============================================================================
-- 2. USERS VIEW & PROFILES
-- Supabase manages credentials in auth.users. This table mirrors public profile data.
-- =============================================================================
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  phone TEXT,
  email TEXT UNIQUE,
  role public.user_role NOT NULL DEFAULT 'commuter',
  preferred_city_id UUID,
  avatar_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Read-only view matching the logical "users" entity without exposing auth secrets
CREATE OR REPLACE VIEW public.users AS
SELECT id, email, full_name, role, preferred_city_id, is_active, created_at
FROM public.profiles;

-- =============================================================================
-- 3. CITIES (Multi-city expansion from day 1)
-- =============================================================================
CREATE TABLE public.cities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  state TEXT NOT NULL,
  country TEXT NOT NULL DEFAULT 'Nigeria',
  center_lat DOUBLE PRECISION NOT NULL,
  center_lng DOUBLE PRECISION NOT NULL,
  default_zoom INTEGER NOT NULL DEFAULT 12,
  timezone TEXT NOT NULL DEFAULT 'Africa/Lagos',
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'beta', 'planned', 'paused')),
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.profiles
  ADD CONSTRAINT fk_profiles_preferred_city
  FOREIGN KEY (preferred_city_id) REFERENCES public.cities(id) ON DELETE SET NULL;

-- =============================================================================
-- 4. TRANSPORT MODES (Extensible without code changes)
-- =============================================================================
CREATE TABLE public.transport_modes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  category public.transport_group NOT NULL,
  description TEXT,
  icon_name TEXT NOT NULL DEFAULT 'bus',
  brand_color TEXT NOT NULL DEFAULT '#0F2544',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================================================
-- 5. OPERATORS & VERIFICATION DOCUMENTS
-- =============================================================================
CREATE TABLE public.operators (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_profile_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  city_id UUID NOT NULL REFERENCES public.cities(id) ON DELETE RESTRICT,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  legal_name TEXT,
  registration_number TEXT,
  contact_email TEXT NOT NULL,
  contact_phone TEXT NOT NULL,
  website TEXT,
  description TEXT,
  verification_status public.verification_status NOT NULL DEFAULT 'pending',
  verified_at TIMESTAMPTZ,
  verified_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  gps_feed_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  gps_api_key_hash TEXT, -- Store ONLY salted SHA-256 hash; never plaintext
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.operator_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  operator_id UUID NOT NULL REFERENCES public.operators(id) ON DELETE CASCADE,
  document_type TEXT NOT NULL CHECK (document_type IN ('cac_certificate', 'lamata_permit', 'operating_license', 'insurance', 'tax_clearance', 'other')),
  storage_path TEXT NOT NULL, -- Private Supabase Storage path
  file_name TEXT NOT NULL,
  verification_status public.verification_status NOT NULL DEFAULT 'pending',
  reviewer_notes TEXT,
  reviewed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================================================
-- 6. VEHICLES
-- =============================================================================
CREATE TABLE public.vehicles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  operator_id UUID NOT NULL REFERENCES public.operators(id) ON DELETE CASCADE,
  city_id UUID NOT NULL REFERENCES public.cities(id) ON DELETE RESTRICT,
  transport_mode_id UUID NOT NULL REFERENCES public.transport_modes(id) ON DELETE RESTRICT,
  fleet_number TEXT NOT NULL,
  plate_number TEXT,
  capacity INTEGER,
  accessibility_features JSONB NOT NULL DEFAULT '[]'::jsonb,
  gps_device_id TEXT UNIQUE,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'maintenance', 'inactive', 'decommissioned')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (operator_id, fleet_number)
);

-- =============================================================================
-- 7. ROUTES, STOPS, ROUTE_STOPS & SCHEDULES
-- =============================================================================
CREATE TABLE public.stops (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  city_id UUID NOT NULL REFERENCES public.cities(id) ON DELETE CASCADE,
  code TEXT,
  name TEXT NOT NULL,
  area TEXT,
  stop_type TEXT NOT NULL DEFAULT 'bus_stop' CHECK (stop_type IN ('bus_stop', 'brt_terminal', 'rail_station', 'jetty', 'motor_park', 'interchange', 'other')),
  lat DOUBLE PRECISION NOT NULL CHECK (lat BETWEEN -90 AND 90),
  lng DOUBLE PRECISION NOT NULL CHECK (lng BETWEEN -180 AND 180),
  amenities JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_interchange BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  data_source public.data_source_type NOT NULL DEFAULT 'scheduled',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.routes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  city_id UUID NOT NULL REFERENCES public.cities(id) ON DELETE CASCADE,
  operator_id UUID REFERENCES public.operators(id) ON DELETE SET NULL,
  transport_mode_id UUID NOT NULL REFERENCES public.transport_modes(id) ON DELETE RESTRICT,
  code TEXT NOT NULL,
  name TEXT NOT NULL,
  origin_label TEXT NOT NULL,
  destination_label TEXT NOT NULL,
  direction_label TEXT,
  color_hex TEXT NOT NULL DEFAULT '#EA580C',
  distance_km NUMERIC(6,2),
  typical_duration_min INTEGER,
  fare_min_ngn NUMERIC(10,2),
  fare_max_ngn NUMERIC(10,2),
  fare_source public.data_source_type NOT NULL DEFAULT 'estimated',
  fare_updated_at TIMESTAMPTZ,
  polyline JSONB NOT NULL DEFAULT '[]'::jsonb, -- Array of [lat, lng] coordinates
  data_source public.data_source_type NOT NULL DEFAULT 'scheduled',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (city_id, code)
);

CREATE TABLE public.route_stops (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  route_id UUID NOT NULL REFERENCES public.routes(id) ON DELETE CASCADE,
  stop_id UUID NOT NULL REFERENCES public.stops(id) ON DELETE CASCADE,
  stop_sequence INTEGER NOT NULL CHECK (stop_sequence >= 1),
  offset_minutes_from_start INTEGER,
  fare_from_origin_ngn NUMERIC(10,2),
  UNIQUE (route_id, stop_sequence),
  UNIQUE (route_id, stop_id)
);

CREATE TABLE public.schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  route_id UUID NOT NULL REFERENCES public.routes(id) ON DELETE CASCADE,
  day_type TEXT NOT NULL CHECK (day_type IN ('weekday', 'saturday', 'sunday', 'holiday', 'daily')),
  first_departure TIME NOT NULL,
  last_departure TIME NOT NULL,
  headway_minutes_peak INTEGER,
  headway_minutes_offpeak INTEGER,
  notes TEXT,
  data_source public.data_source_type NOT NULL DEFAULT 'scheduled',
  effective_from DATE,
  effective_until DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================================================
-- 8. VEHICLE POSITIONS (GPS Telemetry — strictly labeled with source)
-- =============================================================================
CREATE TABLE public.vehicle_positions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vehicle_id UUID REFERENCES public.vehicles(id) ON DELETE CASCADE,
  route_id UUID REFERENCES public.routes(id) ON DELETE SET NULL,
  operator_id UUID REFERENCES public.operators(id) ON DELETE SET NULL,
  city_id UUID NOT NULL REFERENCES public.cities(id) ON DELETE CASCADE,
  lat DOUBLE PRECISION NOT NULL CHECK (lat BETWEEN -90 AND 90),
  lng DOUBLE PRECISION NOT NULL CHECK (lng BETWEEN -180 AND 180),
  heading DOUBLE PRECISION CHECK (heading BETWEEN 0 AND 360),
  speed_kmh NUMERIC(6,2),
  accuracy_meters NUMERIC(6,2),
  direction TEXT,
  position_source public.data_source_type NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  received_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================================================
-- 9. SERVICE UPDATES (Operator / Admin official advisories)
-- =============================================================================
CREATE TABLE public.service_updates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  city_id UUID NOT NULL REFERENCES public.cities(id) ON DELETE CASCADE,
  operator_id UUID REFERENCES public.operators(id) ON DELETE SET NULL,
  route_id UUID REFERENCES public.routes(id) ON DELETE SET NULL,
  transport_mode_id UUID REFERENCES public.transport_modes(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  severity public.update_severity NOT NULL DEFAULT 'info',
  verification_status public.report_status NOT NULL DEFAULT 'operator_verified',
  published_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  starts_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================================================
-- 10. PASSENGER REPORTS, FARE REPORTS & REVIEWS
-- =============================================================================
CREATE TABLE public.passenger_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  city_id UUID NOT NULL REFERENCES public.cities(id) ON DELETE CASCADE,
  transport_mode_id UUID NOT NULL REFERENCES public.transport_modes(id) ON DELETE RESTRICT,
  route_id UUID REFERENCES public.routes(id) ON DELETE SET NULL,
  stop_id UUID REFERENCES public.stops(id) ON DELETE SET NULL,
  reporter_profile_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  reporter_alias TEXT,
  location_label TEXT NOT NULL,
  vehicle_availability TEXT CHECK (vehicle_availability IN ('plenty', 'normal', 'few', 'none', 'unknown')),
  queue_length TEXT CHECK (queue_length IN ('short', 'moderate', 'long', 'severe', 'unknown')),
  reported_fare_ngn NUMERIC(10,2),
  delay_status TEXT CHECK (delay_status IN ('on_time', 'minor_delay', 'major_delay', 'suspended', 'unknown')),
  disruption_flag BOOLEAN NOT NULL DEFAULT FALSE,
  details TEXT NOT NULL,
  lat DOUBLE PRECISION CHECK (lat BETWEEN -90 AND 90),
  lng DOUBLE PRECISION CHECK (lng BETWEEN -180 AND 180),
  verification_status public.report_status NOT NULL DEFAULT 'community_reported',
  corroboration_count INTEGER NOT NULL DEFAULT 0,
  ip_hash TEXT, -- Hashed IP for abuse/rate-limit prevention; never raw IP
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '4 hours'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.fare_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  city_id UUID NOT NULL REFERENCES public.cities(id) ON DELETE CASCADE,
  route_id UUID REFERENCES public.routes(id) ON DELETE SET NULL,
  transport_mode_id UUID NOT NULL REFERENCES public.transport_modes(id) ON DELETE RESTRICT,
  origin_label TEXT NOT NULL,
  destination_label TEXT NOT NULL,
  amount_ngn NUMERIC(10,2) NOT NULL CHECK (amount_ngn > 0 AND amount_ngn < 500000),
  time_of_day TEXT CHECK (time_of_day IN ('morning_peak', 'midday', 'evening_peak', 'night', 'weekend')),
  payment_method TEXT DEFAULT 'cash',
  reporter_profile_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  verification_status public.report_status NOT NULL DEFAULT 'community_reported',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.report_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  passenger_report_id UUID NOT NULL REFERENCES public.passenger_reports(id) ON DELETE CASCADE,
  reviewer_profile_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  action TEXT NOT NULL CHECK (action IN ('corroborate', 'verify', 'flag', 'mark_stale', 'remove')),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================================================
-- 11. EXTENSIBLE PAYMENTS & COWRY ARCHITECTURE
-- Never store card PINs, CVVs, banking passwords or raw account credentials.
-- =============================================================================
CREATE TABLE public.payment_providers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  provider_type TEXT NOT NULL CHECK (provider_type IN ('transit_card', 'payment_rail', 'wallet', 'agency_direct')),
  status public.provider_status NOT NULL DEFAULT 'approval_required',
  supports_balance_check BOOLEAN NOT NULL DEFAULT FALSE,
  supports_topup BOOLEAN NOT NULL DEFAULT FALSE,
  supports_refunds BOOLEAN NOT NULL DEFAULT FALSE,
  api_docs_url TEXT,
  integration_notes TEXT,
  supported_city_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.linked_payment_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  provider_id UUID NOT NULL REFERENCES public.payment_providers(id) ON DELETE RESTRICT,
  external_account_ref TEXT NOT NULL, -- Tokenized/masked ref only (e.g. last 4 digits)
  masked_label TEXT NOT NULL,
  nickname TEXT,
  is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'pending_verification', 'unlinked')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.payment_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reference TEXT UNIQUE NOT NULL,
  idempotency_key TEXT UNIQUE NOT NULL,
  profile_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  provider_id UUID NOT NULL REFERENCES public.payment_providers(id) ON DELETE RESTRICT,
  linked_account_id UUID REFERENCES public.linked_payment_accounts(id) ON DELETE SET NULL,
  transaction_type TEXT NOT NULL CHECK (transaction_type IN ('card_topup', 'balance_check', 'fare_payment', 'refund')),
  amount_ngn NUMERIC(12,2) NOT NULL CHECK (amount_ngn >= 0),
  currency TEXT NOT NULL DEFAULT 'NGN',
  status public.payment_status NOT NULL DEFAULT 'initiated',
  provider_reference TEXT,
  failure_reason TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================================================
-- 12. NOTIFICATIONS & AUDIT LOGS
-- =============================================================================
CREATE TABLE public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  notification_type TEXT NOT NULL DEFAULT 'system' CHECK (notification_type IN ('service_update', 'payment', 'report', 'operator', 'system')),
  related_entity_type TEXT,
  related_entity_id UUID,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_profile_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================================================
-- 13. INDEXES
-- =============================================================================
CREATE INDEX idx_cities_slug ON public.cities(slug);
CREATE INDEX idx_stops_city_id ON public.stops(city_id);
CREATE INDEX idx_stops_coords ON public.stops(lat, lng);
CREATE INDEX idx_routes_city_mode ON public.routes(city_id, transport_mode_id);
CREATE INDEX idx_routes_operator ON public.routes(operator_id);
CREATE INDEX idx_route_stops_route ON public.route_stops(route_id, stop_sequence);
CREATE INDEX idx_vehicle_positions_city_time ON public.vehicle_positions(city_id, recorded_at DESC);
CREATE INDEX idx_vehicle_positions_vehicle_time ON public.vehicle_positions(vehicle_id, recorded_at DESC);
CREATE INDEX idx_service_updates_city_active ON public.service_updates(city_id, is_active, created_at DESC);
CREATE INDEX idx_passenger_reports_city_time ON public.passenger_reports(city_id, created_at DESC);
CREATE INDEX idx_passenger_reports_status_exp ON public.passenger_reports(verification_status, expires_at);
CREATE INDEX idx_fare_reports_route_time ON public.fare_reports(route_id, created_at DESC);
CREATE INDEX idx_payment_tx_profile_time ON public.payment_transactions(profile_id, created_at DESC);
CREATE INDEX idx_payment_tx_status ON public.payment_transactions(status);
CREATE INDEX idx_notifications_profile_read ON public.notifications(profile_id, is_read, created_at DESC);
CREATE INDEX idx_audit_logs_time ON public.audit_logs(created_at DESC);

-- =============================================================================
-- 14. UPDATED_AT TRIGGERS
-- =============================================================================
DO $$
DECLARE tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'profiles', 'cities', 'transport_modes', 'operators', 'vehicles',
    'stops', 'routes', 'schedules', 'service_updates', 'passenger_reports',
    'payment_providers', 'linked_payment_accounts', 'payment_transactions'
  ] LOOP
    EXECUTE format('CREATE TRIGGER set_%I_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();', tbl, tbl);
  END LOOP;
END $$;

-- =============================================================================
-- 15. ROW LEVEL SECURITY (RLS)
-- =============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transport_modes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.operators ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.operator_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stops ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.routes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.route_stops ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vehicle_positions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_updates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.passenger_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fare_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.report_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_providers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.linked_payment_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Role helper function
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin' AND is_active = TRUE
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Public transit catalog: readable by everyone
CREATE POLICY "Public read cities" ON public.cities FOR SELECT USING (true);
CREATE POLICY "Admin manage cities" ON public.cities FOR ALL USING (public.is_admin());

CREATE POLICY "Public read transport_modes" ON public.transport_modes FOR SELECT USING (true);
CREATE POLICY "Admin manage transport_modes" ON public.transport_modes FOR ALL USING (public.is_admin());

CREATE POLICY "Public read stops" ON public.stops FOR SELECT USING (is_active = TRUE OR public.is_admin());
CREATE POLICY "Admin manage stops" ON public.stops FOR ALL USING (public.is_admin());

CREATE POLICY "Public read routes" ON public.routes FOR SELECT USING (is_active = TRUE OR public.is_admin());
CREATE POLICY "Admin manage routes" ON public.routes FOR ALL USING (public.is_admin());

CREATE POLICY "Public read route_stops" ON public.route_stops FOR SELECT USING (true);
CREATE POLICY "Admin manage route_stops" ON public.route_stops FOR ALL USING (public.is_admin());

CREATE POLICY "Public read schedules" ON public.schedules FOR SELECT USING (true);
CREATE POLICY "Admin manage schedules" ON public.schedules FOR ALL USING (public.is_admin());

CREATE POLICY "Public read vehicle_positions" ON public.vehicle_positions FOR SELECT USING (true);
CREATE POLICY "Admin manage vehicle_positions" ON public.vehicle_positions FOR ALL USING (public.is_admin());

CREATE POLICY "Public read service_updates" ON public.service_updates FOR SELECT USING (is_active = TRUE OR public.is_admin());
CREATE POLICY "Operators publish own updates" ON public.service_updates FOR INSERT WITH CHECK (
  public.is_admin() OR EXISTS (
    SELECT 1 FROM public.operators WHERE id = operator_id AND owner_profile_id = auth.uid()
  )
);

-- Profiles
CREATE POLICY "Users view own profile" ON public.profiles FOR SELECT USING (id = auth.uid() OR public.is_admin());
CREATE POLICY "Users update own profile" ON public.profiles FOR UPDATE USING (id = auth.uid()) WITH CHECK (id = auth.uid() AND role = (SELECT role FROM public.profiles WHERE id = auth.uid()));

-- Operators & documents
CREATE POLICY "Public view verified operators" ON public.operators FOR SELECT USING (verification_status = 'verified' OR owner_profile_id = auth.uid() OR public.is_admin());
CREATE POLICY "Authenticated register operator" ON public.operators FOR INSERT WITH CHECK (auth.uid() IS NOT NULL AND owner_profile_id = auth.uid() AND verification_status = 'pending');
CREATE POLICY "Owner or admin update operator" ON public.operators FOR UPDATE USING (owner_profile_id = auth.uid() OR public.is_admin());

CREATE POLICY "Owner or admin read operator docs" ON public.operator_documents FOR SELECT USING (
  public.is_admin() OR EXISTS (SELECT 1 FROM public.operators WHERE id = operator_id AND owner_profile_id = auth.uid())
);
CREATE POLICY "Owner insert operator docs" ON public.operator_documents FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.operators WHERE id = operator_id AND owner_profile_id = auth.uid())
);

CREATE POLICY "Public read active vehicles" ON public.vehicles FOR SELECT USING (status = 'active' OR public.is_admin() OR EXISTS (SELECT 1 FROM public.operators WHERE id = operator_id AND owner_profile_id = auth.uid()));
CREATE POLICY "Owner manage vehicles" ON public.vehicles FOR ALL USING (public.is_admin() OR EXISTS (SELECT 1 FROM public.operators WHERE id = operator_id AND owner_profile_id = auth.uid()));

-- Passenger reports (anonymous or authenticated insert allowed via API validation)
CREATE POLICY "Public read non-removed reports" ON public.passenger_reports FOR SELECT USING (verification_status <> 'removed' OR public.is_admin());
CREATE POLICY "Anyone can submit passenger report" ON public.passenger_reports FOR INSERT WITH CHECK (verification_status IN ('pending', 'community_reported'));
CREATE POLICY "Admin moderate passenger reports" ON public.passenger_reports FOR UPDATE USING (public.is_admin());

CREATE POLICY "Public read fare_reports" ON public.fare_reports FOR SELECT USING (true);
CREATE POLICY "Anyone can submit fare report" ON public.fare_reports FOR INSERT WITH CHECK (true);

CREATE POLICY "Admin read report reviews" ON public.report_reviews FOR SELECT USING (public.is_admin());
CREATE POLICY "Admin insert report reviews" ON public.report_reviews FOR INSERT WITH CHECK (public.is_admin());

-- Payments (strict user isolation)
CREATE POLICY "Public read payment_providers" ON public.payment_providers FOR SELECT USING (true);
CREATE POLICY "Admin manage payment_providers" ON public.payment_providers FOR ALL USING (public.is_admin());

CREATE POLICY "Users manage own linked payment accounts" ON public.linked_payment_accounts FOR ALL USING (profile_id = auth.uid() OR public.is_admin()) WITH CHECK (profile_id = auth.uid());

CREATE POLICY "Users view own payment transactions" ON public.payment_transactions FOR SELECT USING (profile_id = auth.uid() OR public.is_admin());
CREATE POLICY "Admin manage payment transactions" ON public.payment_transactions FOR ALL USING (public.is_admin());

-- Notifications & Audit Logs
CREATE POLICY "Users read own notifications" ON public.notifications FOR SELECT USING (profile_id = auth.uid() OR public.is_admin());
CREATE POLICY "Users mark own notifications read" ON public.notifications FOR UPDATE USING (profile_id = auth.uid());

CREATE POLICY "Admin view audit logs" ON public.audit_logs FOR SELECT USING (public.is_admin());
