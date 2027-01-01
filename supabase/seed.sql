-- =============================================================================
-- LiveBus NG — Seed Data (Development / DEMO Dataset)
-- Clearly marked data sources: 'scheduled', 'estimated', 'community_reported'
-- NEVER represents unverified coordinates as live GPS.
-- =============================================================================

-- 1. CITIES
INSERT INTO public.cities (slug, name, state, center_lat, center_lng, default_zoom, status, is_default)
VALUES
  ('lagos', 'Lagos', 'Lagos State', 6.5244, 3.3792, 12, 'active', TRUE),
  ('abuja', 'Abuja', 'FCT', 9.0765, 7.3986, 12, 'planned', FALSE),
  ('ibadan', 'Ibadan', 'Oyo State', 7.3775, 3.9470, 12, 'planned', FALSE),
  ('port-harcourt', 'Port Harcourt', 'Rivers State', 4.8156, 7.0498, 12, 'planned', FALSE)
ON CONFLICT (slug) DO NOTHING;

-- 2. TRANSPORT MODES
INSERT INTO public.transport_modes (slug, name, category, description, icon_name, brand_color, sort_order)
VALUES
  ('brt', 'BRT Bus', 'bus', 'Dedicated-corridor Bus Rapid Transit services across Lagos.', 'bus', '#EA580C', 1),
  ('city_bus', 'City Bus', 'bus', 'Regulated intra-city bus routes and feeder services.', 'bus-front', '#0F2544', 2),
  ('danfo', 'Danfo', 'bus', 'Commercial yellow commuter buses operating major corridors.', 'bus', '#D97706', 3),
  ('korope', 'Korope Minibus', 'bus', 'Short-distance neighborhood shuttle minibuses.', 'car-front', '#0284C7', 4),
  ('minibus', 'Commercial Minibus', 'bus', 'Regional and estate-connector commercial minibuses.', 'van', '#475569', 5),
  ('blue_line', 'Lagos Blue Line', 'rail', 'Electric metro rail corridor connecting Marina and Mile 2.', 'train-front', '#1D4ED8', 6),
  ('red_line', 'Lagos Red Line', 'rail', 'Commuter rail corridor linking Oyingbo, Ikeja and Agbado.', 'train-front', '#B91C1C', 7),
  ('lagos_ferry', 'Lagos Ferry', 'water', 'Scheduled lagoon ferry services between Island and Mainland jetties.', 'ship', '#0E7490', 8),
  ('passenger_boat', 'Passenger Boat', 'water', 'Licensed commercial passenger boats serving waterfront terminals.', 'anchor', '#0369A1', 9),
  ('keke_napep', 'Keke Napep', 'other', 'Three-wheeler last-mile tricycles operating feeder zones.', 'bike', '#0F766E', 10),
  ('other_road', 'Other Transport', 'other', 'Approved shuttle and emerging Nigerian public transit modes.', 'compass', '#334155', 11)
ON CONFLICT (slug) DO NOTHING;

-- 3. PAYMENT PROVIDERS
INSERT INTO public.payment_providers (
  slug, name, provider_type, status, supports_balance_check, supports_topup, supports_refunds, api_docs_url, integration_notes
)
VALUES
  (
    'cowry',
    'Cowry (Touch and Pay Technologies)',
    'transit_card',
    'approval_required',
    TRUE,
    TRUE,
    FALSE,
    'https://touchandpay.me',
    'Requires authorised partner API agreement and credentials from Touch and Pay Technologies before live balance checks or top-ups can execute.'
  ),
  (
    'paystack',
    'Paystack',
    'payment_rail',
    'sandbox',
    FALSE,
    TRUE,
    TRUE,
    'https://paystack.com/docs',
    'Optional Nigerian payment gateway for funding verified Cowry/transit wallet top-ups once merchant approval and server secrets are configured.'
  ),
  (
    'flutterwave',
    'Flutterwave',
    'payment_rail',
    'approval_required',
    FALSE,
    TRUE,
    TRUE,
    'https://developer.flutterwave.com',
    'Optional secondary Nigerian payment rail requiring live API keys and webhook hash configuration.'
  )
ON CONFLICT (slug) DO NOTHING;

-- 4. DEMO OPERATORS (Strictly labeled unverified/pending unless actually onboarded)
INSERT INTO public.operators (city_id, slug, name, legal_name, contact_email, contact_phone, description, verification_status, gps_feed_enabled)
SELECT c.id, v.slug, v.name, v.legal_name, v.contact_email, v.contact_phone, v.description, v.verification_status::public.verification_status, FALSE
FROM public.cities c
CROSS JOIN (VALUES
  ('lagos-brt-demo', 'Lagos Bus Corridor (DEMO Profile)', 'DEMO Reference Operator Entry', 'ops-demo@livebus.ng', '+234 000 000 0001', 'Reference corridor profile for development. Official LAMATA / operator API agreement required for live verification.', 'pending'),
  ('lagos-rail-demo', 'Lagos Urban Rail (DEMO Profile)', 'DEMO Reference Rail Entry', 'rail-demo@livebus.ng', '+234 000 000 0002', 'Reference profile for Blue Line & Red Line corridor schedules. No live GPS telemetry connected yet.', 'pending'),
  ('lagos-ferry-demo', 'Lagos Lagoon Ferry (DEMO Profile)', 'DEMO Reference Water Entry', 'ferry-demo@livebus.ng', '+234 000 000 0003', 'Reference profile for Lagos lagoon jetty connections. Requires official operator API feed.', 'pending')
) AS v(slug, name, legal_name, contact_email, contact_phone, description, verification_status)
WHERE c.slug = 'lagos'
ON CONFLICT (slug) DO NOTHING;

-- 5. SAMPLE LAGOS STOPS (Real public coordinates from OpenStreetMap / Lagos landmarks)
INSERT INTO public.stops (city_id, code, name, area, stop_type, lat, lng, is_interchange, data_source)
SELECT c.id, v.code, v.name, v.area, v.stop_type, v.lat, v.lng, v.is_interchange, 'scheduled'::public.data_source_type
FROM public.cities c
CROSS JOIN (VALUES
  ('LOS-IKD', 'Ikorodu BRT Terminal', 'Ikorodu', 'brt_terminal', 6.6169, 3.5048, TRUE),
  ('LOS-KTP', 'Ketu Bus Stop', 'Ketu', 'bus_stop', 6.5973, 3.3887, FALSE),
  ('LOS-OJO', 'Ojota Bus Terminal', 'Ojota', 'interchange', 6.5880, 3.3792, TRUE),
  ('LOS-MDY', 'Maryland Bus Stop', 'Maryland', 'bus_stop', 6.5715, 3.3676, FALSE),
  ('LOS-FDP', 'Fadeyi Bus Stop', 'Fadeyi', 'bus_stop', 6.5290, 3.3645, FALSE),
  ('LOS-TBS', 'TBS / CMS Marina', 'Lagos Island', 'interchange', 6.4508, 3.3948, TRUE),
  ('LOS-OSH', 'Oshodi Transport Interchange', 'Oshodi', 'interchange', 6.5568, 3.3414, TRUE),
  ('LOS-IKJ', 'Ikeja Along / Rail Station', 'Ikeja', 'interchange', 6.5955, 3.3408, TRUE),
  ('LOS-OYG', 'Oyingbo Rail Terminal', 'Oyingbo', 'rail_station', 6.4800, 3.3812, TRUE),
  ('LOS-AGB', 'Agbado Rail Station', 'Agbado', 'rail_station', 6.6531, 3.3106, FALSE),
  ('LOS-ML2', 'Mile 2 Interchange', 'Mile 2', 'interchange', 6.4648, 3.3168, TRUE),
  ('LOS-NTN', 'National Theatre Station', 'Iganmu', 'rail_station', 6.4765, 3.3688, FALSE),
  ('LOS-MRN', 'Marina Rail & Ferry Terminal', 'Marina', 'interchange', 6.4494, 3.3886, TRUE),
  ('LOS-FKO', 'Falomo Jetty', 'Ikoyi', 'jetty', 6.4418, 3.4282, FALSE),
  ('LOS-LKK', 'Lekki Phase 1 Terminal', 'Lekki', 'jetty', 6.4449, 3.4706, FALSE),
  ('LOS-EBD', 'Ebute-Ero Jetty', 'Lagos Island', 'jetty', 6.4631, 3.3817, FALSE),
  ('LOS-IKJ-F', 'Ikorodu Ferry Terminal (Ipakodo)', 'Ikorodu', 'jetty', 6.5993, 3.4754, TRUE)
) AS v(code, name, area, stop_type, lat, lng, is_interchange)
WHERE c.slug = 'lagos'
ON CONFLICT DO NOTHING;
