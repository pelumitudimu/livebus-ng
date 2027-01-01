import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowRight,
  Bus,
  Compass,
  CreditCard,
  MessageSquarePlus,
  ShieldCheck,
  Ship,
  TrainFront,
  AlertCircle,
} from 'lucide-react';
import { catalog, getStore } from '@/lib/store';
import { QuickRouteForm } from '@/components/home/QuickRouteForm';
import { DataSourceBadge, SeverityBadge } from '@/components/ui/Badges';
import { formatRelativeTime } from '@/lib/utils';

const MODE_CARDS = [
  {
    href: '/track/bus',
    title: 'Bus Tracking',
    subtitle: 'BRT, City Bus, Danfo, Korope & Minibuses',
    image: '/images/hero-lagos.jpg',
    icon: Bus,
    stat: '3 reference corridors',
  },
  {
    href: '/track/rail',
    title: 'Rail Tracking',
    subtitle: 'Lagos Blue Line & Red Line corridors',
    image: '/images/rail-lagos.jpg',
    icon: TrainFront,
    stat: '2 rail lines mapped',
  },
  {
    href: '/track/water',
    title: 'Water Tracking',
    subtitle: 'Lagos lagoon ferries & passenger boats',
    image: '/images/ferry-lagos.jpg',
    icon: Ship,
    stat: '2 water routes mapped',
  },
];

export default function HomePage() {
  const store = getStore();
  const stops = catalog.stops;
  const recentUpdates = store.serviceUpdates.slice(0, 3);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-[#0B1F3A] text-white overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src="/images/hero-lagos.jpg"
            alt="Modern orange and navy rapid transit bus moving beneath an elevated metro rail line in Lagos"
            fill
            priority
            className="object-cover object-center opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0B1F3A]/80 via-[#0B1F3A]/75 to-[#0B1F3A]" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-16 lg:pt-20 lg:pb-24 space-y-10">
          <div className="max-w-3xl space-y-5">
            <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight leading-[1.08] text-white">
              Move Smarter.
              <br />
              Travel Better.
            </h1>
            <p className="text-base sm:text-lg text-slate-200 max-w-2xl leading-relaxed">
              LiveBus NG brings Nigeria’s buses, BRT, rail lines, ferries, commuter reports, and Cowry transport payments into one trusted platform — launching in Lagos first.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/track/bus"
                className="inline-flex items-center gap-2 rounded-lg bg-[#EA580C] hover:bg-[#C2410C] px-5 py-2.5 text-sm font-semibold text-white transition-colors"
              >
                Open Tracking Maps
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/payments"
                className="inline-flex items-center gap-2 rounded-lg bg-white/10 hover:bg-white/15 border border-white/20 px-5 py-2.5 text-sm font-semibold text-white transition-colors"
              >
                <CreditCard className="w-4 h-4" />
                Cowry &amp; Payments
              </Link>
            </div>
          </div>

          {/* Embedded Quick Multimodal Route Planner */}
          <QuickRouteForm stops={stops} />
        </div>
      </section>

      {/* Separate Tracking Maps Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B1F3A]">
              Dedicated tracking maps for every mode
            </h2>
            <p className="text-sm sm:text-base text-slate-600 max-w-2xl">
              Separate OpenStreetMap tracking views built so buses, trains, ferries, and last-mile modes stay clear and fast on mobile.
            </p>
          </div>
          <Link
            href="/track/other"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#EA580C] hover:text-[#C2410C]"
          >
            <Compass className="w-4 h-4" />
            Explore Keke &amp; Other Modes →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {MODE_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.href}
                href={card.href}
                className="group rounded-2xl border border-slate-200 bg-white overflow-hidden hover:border-[#EA580C]/60 hover:shadow-md transition-all flex flex-col"
              >
                <div className="relative h-48 overflow-hidden bg-slate-100">
                  <Image
                    src={card.image}
                    alt={card.title}
                    fill
                    className="object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-base font-bold text-[#0B1F3A]">
                        <Icon className="w-4 h-4 text-[#EA580C]" />
                        {card.title}
                      </span>
                      <DataSourceBadge source="scheduled" compact />
                    </div>
                    <p className="text-sm text-slate-600">{card.subtitle}</p>
                  </div>
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-500 pt-3 border-t border-slate-100">
                    <span>{card.stat}</span>
                    <span className="text-[#EA580C] inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                      Open map <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Core Platform Pillars (Accuracy & Trust) */}
      <section className="bg-slate-50 border-y border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#0B1F3A] text-white flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-[#0B1F3A]">Zero fabricated live data</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Every route, arrival window, and fare is tagged clearly as <strong>Live GPS</strong>, <strong>Scheduled</strong>, <strong>Estimated</strong>, or <strong>Passenger Reported</strong>. Real-time positions only appear once verified operator APIs transmit.
            </p>
          </div>

          <div className="space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#EA580C] text-white flex items-center justify-center">
              <CreditCard className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-[#0B1F3A]">Cowry-ready payment architecture</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Designed for authorised Touch and Pay Technologies (Cowry) API integration alongside Paystack and Flutterwave rails — using idempotency keys, server-side verification, and zero stored PINs.
            </p>
            <Link href="/payments" className="inline-flex text-xs font-semibold text-[#EA580C] hover:underline">
              Check integration status →
            </Link>
          </div>

          <div className="space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#0B1F3A] text-white flex items-center justify-center">
              <MessageSquarePlus className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-[#0B1F3A]">Community + Operator updates</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Commuters can report queue lengths, vehicle availability, fares, and delays with automatic expiration and corroboration — no account required to help fellow Nigerians move smarter.
            </p>
            <Link href="/report" className="inline-flex text-xs font-semibold text-[#EA580C] hover:underline">
              Submit a report →
            </Link>
          </div>
        </div>
      </section>

      {/* Latest Service Updates & Operator Callout */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-extrabold text-[#0B1F3A]">Transport Updates</h2>
            <Link href="/updates" className="text-sm font-semibold text-[#EA580C] hover:underline">
              See all →
            </Link>
          </div>
          <div className="space-y-3">
            {recentUpdates.map((upd) => (
              <article
                key={upd.id}
                className="rounded-xl border border-slate-200 bg-white p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <SeverityBadge severity={upd.severity} />
                    {upd.routeCode && (
                      <span className="font-mono text-xs font-semibold text-slate-500">{upd.routeCode}</span>
                    )}
                    <span className="text-xs text-slate-400">· {upd.operatorName}</span>
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-[#0B1F3A]">{upd.title}</h3>
                  <p className="text-sm text-slate-600">{upd.body}</p>
                </div>
                <span className="text-xs text-slate-400 whitespace-nowrap">
                  {formatRelativeTime(upd.startsAt)}
                </span>
              </article>
            ))}
          </div>
        </div>

        <aside className="lg:col-span-5">
          <div className="rounded-2xl bg-[#0B1F3A] text-white p-6 sm:p-8 space-y-5 h-full flex flex-col justify-between">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-orange-300">
                <AlertCircle className="w-4 h-4" />
                For Transport Operators
              </div>
              <h2 className="text-2xl font-extrabold leading-tight">
                Operate buses, rail, or ferries in Nigeria?
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Apply for a verified LiveBus NG operator account to manage routes and schedules, publish official disruption alerts, review commuter reports, and stream live GPS positions via our secure telemetry API.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/operator/register"
                className="inline-flex items-center justify-center rounded-lg bg-[#EA580C] hover:bg-[#C2410C] px-4 py-2.5 text-sm font-semibold text-white transition-colors"
              >
                Register Organisation
              </Link>
              <Link
                href="/operator/dashboard"
                className="inline-flex items-center justify-center rounded-lg border border-white/25 hover:bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition-colors"
              >
                Open Operator Portal
              </Link>
            </div>
          </div>
        </aside>
      </section>
    </div>
  );
}
