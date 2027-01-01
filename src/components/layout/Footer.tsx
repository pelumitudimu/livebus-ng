import React from 'react';
import Link from 'next/link';
import { Logo } from '@/components/ui/Logo';
import { FounderModalTrigger } from '@/components/ui/FounderModal';

const COLUMNS = [
  {
    title: 'Tracking Maps',
    links: [
      { href: '/track/bus', label: 'Bus Tracking' },
      { href: '/track/rail', label: 'Rail Tracking' },
      { href: '/track/water', label: 'Water Tracking' },
      { href: '/track/other', label: 'Other Transport' },
    ],
  },
  {
    title: 'Commuter Tools',
    links: [
      { href: '/routes', label: 'Find a Route' },
      { href: '/updates', label: 'Transport Updates' },
      { href: '/payments', label: 'Payments & Cowry' },
      { href: '/report', label: 'Passenger Reporting' },
      { href: '/dashboard', label: 'User Dashboard' },
    ],
  },
  {
    title: 'Operators & Admin',
    links: [
      { href: '/operator/register', label: 'Operator Registration' },
      { href: '/operator/dashboard', label: 'Operator Dashboard' },
      { href: '/admin', label: 'Admin Dashboard' },
    ],
  },
  {
    title: 'Platform',
    links: [
      { href: '/about', label: 'About LiveBus NG' },
      { href: '/contact', label: 'Contact' },
      { href: '/privacy', label: 'Privacy Policy' },
      { href: '/terms', label: 'Terms & Conditions' },
    ],
  },
];

export function Footer() {
  return (
    <footer className="bg-[#0B1F3A] text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-10">
          <div className="lg:col-span-2 space-y-4">
            <Logo variant="dark" />
            <p className="text-sm leading-relaxed text-slate-300 max-w-sm">
              Nigeria’s multimodal public transportation platform built for clarity, safety, and trust. Launching in Lagos with multi-city architecture ready for Abuja, Ibadan, and Port Harcourt.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="inline-flex items-center rounded-md bg-white/10 px-2.5 py-1 text-[11px] font-medium text-slate-200">
                Lagos (Active)
              </span>
              <span className="inline-flex items-center rounded-md bg-white/5 px-2.5 py-1 text-[11px] text-slate-400">
                Abuja (Planned)
              </span>
              <span className="inline-flex items-center rounded-md bg-white/5 px-2.5 py-1 text-[11px] text-slate-400">
                Ibadan (Planned)
              </span>
              <span className="inline-flex items-center rounded-md bg-white/5 px-2.5 py-1 text-[11px] text-slate-400">
                Port Harcourt (Planned)
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2 pt-2">
              <Link
                href="/contact"
                className="inline-flex items-center justify-center rounded-lg bg-[#EA580C] hover:bg-[#C2410C] px-4 py-2 text-xs font-semibold text-white transition-colors"
              >
                Contact Us
              </Link>
              <a
                href="tel:+2348028353115"
                className="inline-flex items-center rounded-lg border border-white/20 hover:bg-white/10 px-3 py-2 text-xs font-mono text-slate-200 transition-colors"
              >
                08028353115
              </a>
              <a
                href="tel:+2348082009459"
                className="inline-flex items-center rounded-lg border border-white/20 hover:bg-white/10 px-3 py-2 text-xs font-mono text-slate-200 transition-colors"
              >
                08082009459
              </a>
            </div>
          </div>

          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-white mb-3.5">
                {col.title}
              </h3>
              <ul className="space-y-2.5 text-sm">
                {col.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-slate-300 hover:text-[#EA580C] transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-400">
          <p>
            © {new Date().getFullYear()} LiveBus NG · Founded &amp; developed by{' '}
            <FounderModalTrigger className="text-slate-200 hover:text-[#EA580C] font-medium underline underline-offset-2 cursor-pointer">
              Pelumi Oluwatudimu
            </FounderModalTrigger>
            .
          </p>
          <p>
            Data transparency notice: Map tiles © OpenStreetMap contributors. Demo/scheduled entries are never represented as live GPS.
          </p>
        </div>
      </div>
    </footer>
  );
}
