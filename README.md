# LiveBus NG — Move Smarter. Travel Better.

A mobile-first Nigerian multimodal public transportation platform built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Leaflet + OpenStreetMap**, and **Supabase (PostgreSQL + Auth + RLS)**.

> **Launch Status:** Lagos is the initial launch city, with multi-city architecture ready for Abuja, Ibadan, Port Harcourt, and beyond. Where live external APIs (LAMATA GTFS-RT, rail/ferry GPS telemetry, Cowry / Touch and Pay Technologies) are not yet connected with official credentials, LiveBus NG **explicitly labels data as DEMO / Scheduled / Estimated / Approval Required** and **never fabricates live GPS positions or fake payment confirmations**.

---

## Included Pages (All 17 Routes)

| Page | Route |
| --- | --- |
| Home | `/` |
| Find a Route (Multimodal Planner) | `/routes` |
| Bus Tracking (BRT, City Bus, Danfo, Korope) | `/track/bus` |
| Rail Tracking (Lagos Blue & Red Lines) | `/track/rail` |
| Water Tracking (Ferries & Passenger Boats) | `/track/water` |
| Other Transport (Keke Napep & Feeders) | `/track/other` |
| Transport Updates | `/updates` |
| Payments & Cowry | `/payments` |
| Passenger Reporting | `/report` |
| Operator Registration | `/operator/register` |
| Operator Dashboard | `/operator/dashboard` |
| User Dashboard | `/dashboard` |
| Admin Dashboard | `/admin` |
| About LiveBus NG | `/about` |
| Contact | `/contact` |
| Privacy Policy | `/privacy` |
| Terms and Conditions | `/terms` |

---

## API Endpoints

- `GET /api/catalog` — Multi-city transit catalog (cities, modes, stops, routes, integration status)
- `GET /api/planner?origin=...&destination=...&mode=...` — Direct & 1-transfer multimodal journey planner
- `GET / POST /api/reports` — Passenger reporting (with Zod validation, honeypot, and 4-hour expiry)
- `PATCH /api/reports/[id]` — Commuter corroboration and admin moderation (`corroborate`, `verify`, `mark_stale`, `remove`)
- `GET / POST /api/operators` — Operator directory and registration applications (`pending` status by default)
- `PATCH /api/operators/[id]` — Admin operator verification workflow
- `GET / POST /api/updates` — Service advisories & disruption notices
- `GET / POST /api/telemetry/position` — Authorised operator GPS ingest endpoint (rejects unauthenticated requests with HTTP `401`)
- `GET / POST /api/payments` — Extensible payment provider adapter API with server-side references, idempotency keys, and masked card identifiers
- `POST /api/contact` — Inquiries & partnership form submission

---

## Local Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Visit `http://localhost:3000`.

### Environment Variables

See `.env.example` for the full list. Key variables:
- `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` / `SUPABASE_SERVICE_ROLE_KEY`
- `TELEMETRY_API_KEY_PEPPER` (server-only)
- `COWRY_API_BASE_URL`, `COWRY_API_KEY`, `COWRY_API_SECRET`, `COWRY_WEBHOOK_SECRET` (requires approval from Touch and Pay Technologies)
- `PAYSTACK_SECRET_KEY`, `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY` (optional settlement rail)
- `FLUTTERWAVE_SECRET_KEY`, `FLUTTERWAVE_WEBHOOK_HASH` (optional settlement rail)
- `NEXT_PUBLIC_MAP_TILE_URL` (defaults to OpenStreetMap)

---

## Supabase Database Setup

1. Create a Supabase project.
2. Run [`supabase/migrations/0001_initial_schema.sql`](supabase/migrations/0001_initial_schema.sql) in the Supabase SQL Editor (creates all 21 tables, enums, indexes, `updated_at` triggers, and Row Level Security policies).
3. Run [`supabase/seed.sql`](supabase/seed.sql) to populate Lagos, planned expansion cities, transport modes, payment providers, and reference stops.
4. Create a private Storage bucket named `operator_documents` for operator verification uploads.
5. Configure Auth redirect URLs and promote your first administrator profile in `public.profiles` (`role = 'admin'`).

---

## External Integrations Required for Full Live Operations

1. **Touch and Pay Technologies (Cowry):** Contact for partner commercial agreement and live API keys to activate real card balance checks and top-ups.
2. **LAMATA / Lagos Rail / Lagos Ferry / LASWA:** Obtain official GTFS static and GTFS-RT or fleet telemetry feeds, or onboard participating operators to stream to `POST /api/telemetry/position`.
3. **Production RBAC Enforcement:** Connect Supabase Auth sessions inside middleware and server routes to restrict `/admin` and `/operator/dashboard` mutations to verified roles.

---

## Deploying to Vercel

1. Push this repository to GitHub / GitLab.
2. Import into Vercel (Next.js preset auto-detected).
3. Add the required environment variables from `.env.example` in Vercel Project Settings (never expose server-only secrets with `NEXT_PUBLIC_`).
4. Deploy!
