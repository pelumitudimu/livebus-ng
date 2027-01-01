import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { ShieldCheck, Globe2, Radio, CreditCard } from 'lucide-react';

export const metadata: Metadata = {
  title: 'About LiveBus NG',
  description: 'Learn about LiveBus NG, our mission to unify Nigerian public transportation, and our commitment to data accuracy.',
};

export default function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="space-y-4">
        <span className="inline-flex items-center rounded-md bg-orange-50 border border-orange-200 px-2.5 py-1 text-[11px] font-semibold text-[#EA580C] uppercase tracking-wider">
          Move Smarter. Travel Better.
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0B1F3A]">
          About LiveBus NG
        </h1>
        <p className="text-base text-slate-600 leading-relaxed max-w-3xl">
          LiveBus NG is a mobile-first Nigerian public transportation platform built to help everyday commuters find reliable routes, monitor buses, trains, and ferries, share real-world conditions, and eventually pay seamlessly through authorised transit cards like Cowry.
        </p>
      </div>

      <div className="relative h-64 sm:h-80 rounded-2xl overflow-hidden border border-slate-200">
        <Image
          src="/images/rail-lagos.jpg"
          alt="Modern elevated commuter rail in Lagos, Nigeria"
          fill
          className="object-cover"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-2">
          <ShieldCheck className="w-5 h-5 text-[#EA580C]" />
          <h2 className="text-lg font-bold text-[#0B1F3A]">Accuracy Over Hype</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Commuters lose trust when apps show fake moving bus icons. LiveBus NG enforces strict separation between <strong>Live GPS</strong>, <strong>Scheduled</strong>, <strong>Estimated</strong>, and <strong>Passenger Reported</strong> data.
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-2">
          <Globe2 className="w-5 h-5 text-[#0B1F3A]" />
          <h2 className="text-lg font-bold text-[#0B1F3A]">Built for Multi-City Expansion</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Starting with Lagos, our PostgreSQL/Supabase data model lets administrators add Abuja, Ibadan, Port Harcourt, new transport modes, and new operators without rebuilding the platform.
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-2">
          <Radio className="w-5 h-5 text-[#0B1F3A]" />
          <h2 className="text-lg font-bold text-[#0B1F3A]">Open Partner Telemetry</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Transport agencies and private fleet operators can stream authorised vehicle positions through our authenticated API or future driver apps to power genuine real-time arrivals.
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-2">
          <CreditCard className="w-5 h-5 text-[#EA580C]" />
          <h2 className="text-lg font-bold text-[#0B1F3A]">Authorised Payment Integrations</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Our payment architecture is prepared for Touch and Pay Technologies (Cowry) API approval alongside Nigerian payment rails like Paystack and Flutterwave — with full server-side verification and zero stored PINs.
          </p>
        </div>
      </div>

      {/* Founder & Developer Section */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <div
            className="w-20 h-20 rounded-2xl bg-[#0B1F3A] text-white flex items-center justify-center text-2xl font-extrabold tracking-tight shrink-0 border-2 border-[#EA580C]/30"
            aria-label="Founder photograph placeholder"
          >
            PO
          </div>
          <div className="space-y-1">
            <span className="inline-flex items-center rounded-md bg-orange-50 border border-orange-200 px-2.5 py-0.5 text-[11px] font-semibold text-[#EA580C] uppercase tracking-wider">
              Founder &amp; Developer
            </span>
            <h2 className="text-2xl font-extrabold text-[#0B1F3A]">Pelumi Oluwatudimu</h2>
            <p className="text-sm font-medium text-slate-500">Founder &amp; Developer, LiveBus NG</p>
          </div>
        </div>

        <div className="space-y-3 text-sm sm:text-base text-slate-600 leading-relaxed">
          <p>
            Pelumi Oluwatudimu is the founder and developer of LiveBus NG, a Nigerian mobility technology initiative created to make public transportation information more accessible, connected and convenient.
          </p>
          <p>
            With an interest in technology, innovation and solving everyday Nigerian problems, he is working towards building a platform that brings different public transportation systems together.
          </p>
          <p>
            His vision is to make it easier for commuters to discover routes, understand available transport options, access reliable travel information and navigate their cities with confidence.
          </p>
          <p>
            LiveBus NG is being developed with the ambition of transforming how Nigerians discover and interact with public transportation.
          </p>
        </div>
      </section>

      <div className="rounded-2xl bg-[#0B1F3A] text-white p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold">Partner with LiveBus NG</h2>
          <p className="text-sm text-slate-300 mt-1">
            Operators, agencies, researchers, and payment providers are welcome to reach out.
          </p>
        </div>
        <Link
          href="/contact"
          className="inline-flex items-center justify-center rounded-lg bg-[#EA580C] hover:bg-[#C2410C] px-5 py-2.5 text-sm font-semibold text-white whitespace-nowrap"
        >
          Contact Us
        </Link>
      </div>
    </div>
  );
}
