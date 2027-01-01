'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Bus,
  ChevronDown,
  Compass,
  Menu,
  Ship,
  TrainFront,
  X,
  Info,
} from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { cn } from '@/lib/utils';

const TRACK_LINKS = [
  { href: '/track/bus', label: 'Bus Tracking', desc: 'BRT, City Bus, Danfo & Korope', icon: Bus },
  { href: '/track/rail', label: 'Rail Tracking', desc: 'Lagos Blue & Red Lines', icon: TrainFront },
  { href: '/track/water', label: 'Water Tracking', desc: 'Ferries & Passenger Boats', icon: Ship },
  { href: '/track/other', label: 'Other Transport', desc: 'Keke Napep & Last-Mile Feeders', icon: Compass },
];

const NAV_LINKS = [
  { href: '/routes', label: 'Find a Route' },
  { href: '/updates', label: 'Updates' },
  { href: '/payments', label: 'Payments & Cowry' },
  { href: '/report', label: 'Report' },
];

export function Header() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [trackOpen, setTrackOpen] = useState(false);

  const isTrackActive = pathname.startsWith('/track');

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200">
      {/* Subtle data transparency strip */}
      <div className="bg-[#0B1F3A] text-slate-100 text-[11px] sm:text-xs py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 truncate">
            <Info className="w-3.5 h-3.5 text-[#EA580C] shrink-0" />
            <span className="truncate">
              <strong>Lagos Launch Build:</strong> Corridor maps & schedules are active. Live GPS &amp; Cowry APIs await official partner credentials.
            </span>
          </div>
          <Link
            href="/operator/register"
            className="hidden sm:inline-flex text-orange-300 hover:text-orange-200 font-medium whitespace-nowrap"
          >
            Connect operator feed →
          </Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link href="/" className="shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EA580C] rounded-md">
            <Logo />
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Primary" className="hidden lg:flex items-center gap-1">
            {NAV_LINKS.slice(0, 1).map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                  pathname === item.href
                    ? 'text-[#EA580C] bg-orange-50'
                    : 'text-slate-700 hover:text-[#0B1F3A] hover:bg-slate-50'
                )}
              >
                {item.label}
              </Link>
            ))}

            {/* Tracking Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setTrackOpen(true)}
              onMouseLeave={() => setTrackOpen(false)}
            >
              <button
                type="button"
                id="nav-track-dropdown"
                onClick={() => setTrackOpen((v) => !v)}
                aria-expanded={trackOpen}
                className={cn(
                  'inline-flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                  isTrackActive
                    ? 'text-[#EA580C] bg-orange-50'
                    : 'text-slate-700 hover:text-[#0B1F3A] hover:bg-slate-50'
                )}
              >
                Tracking Maps
                <ChevronDown className={cn('w-4 h-4 transition-transform', trackOpen && 'rotate-180')} />
              </button>
              {trackOpen && (
                <div className="absolute left-0 top-full pt-1 w-72 z-50">
                  <div className="bg-white rounded-xl border border-slate-200 shadow-xl p-2 space-y-1">
                    {TRACK_LINKS.map((link) => {
                      const Icon = link.icon;
                      return (
                        <Link
                          key={link.href}
                          href={link.href}
                          onClick={() => setTrackOpen(false)}
                          className={cn(
                            'flex items-start gap-3 p-2.5 rounded-lg transition-colors',
                            pathname === link.href
                              ? 'bg-orange-50 text-[#0B1F3A]'
                              : 'hover:bg-slate-50 text-slate-700'
                          )}
                        >
                          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0B1F3A]/5 text-[#0B1F3A]">
                            <Icon className="w-4 h-4" />
                          </span>
                          <span>
                            <span className="block text-sm font-semibold text-[#0B1F3A]">{link.label}</span>
                            <span className="block text-xs text-slate-500">{link.desc}</span>
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {NAV_LINKS.slice(1).map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                  pathname === item.href
                    ? 'text-[#EA580C] bg-orange-50'
                    : 'text-slate-700 hover:text-[#0B1F3A] hover:bg-slate-50'
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="hidden lg:flex items-center gap-2">
            <Link
              href="/dashboard"
              className="px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:text-[#0B1F3A] hover:bg-slate-50 transition-colors"
            >
              My Account
            </Link>
            <Link
              href="/operator/dashboard"
              className="px-3.5 py-2 rounded-lg text-sm font-semibold bg-[#0B1F3A] text-white hover:bg-[#122E54] transition-colors"
            >
              Operator Portal
            </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            id="mobile-menu-toggle"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 space-y-4 max-h-[82vh] overflow-y-auto">
          <div className="space-y-1">
            <p className="px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Commuter Tools
            </p>
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  'block px-3 py-2.5 rounded-lg text-sm font-medium',
                  pathname === item.href
                    ? 'bg-orange-50 text-[#EA580C]'
                    : 'text-slate-700 hover:bg-slate-50'
                )}
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="space-y-1">
            <p className="px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Tracking Maps
            </p>
            {TRACK_LINKS.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium',
                    pathname === link.href
                      ? 'bg-orange-50 text-[#EA580C]'
                      : 'text-slate-700 hover:bg-slate-50'
                  )}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </div>

          <div className="pt-3 border-t border-slate-200 grid grid-cols-2 gap-2">
            <Link
              href="/dashboard"
              onClick={() => setMobileOpen(false)}
              className="text-center px-3 py-2.5 rounded-lg border border-slate-200 text-sm font-semibold text-[#0B1F3A]"
            >
              User Dashboard
            </Link>
            <Link
              href="/operator/dashboard"
              onClick={() => setMobileOpen(false)}
              className="text-center px-3 py-2.5 rounded-lg bg-[#0B1F3A] text-sm font-semibold text-white"
            >
              Operator Portal
            </Link>
            <Link
              href="/operator/register"
              onClick={() => setMobileOpen(false)}
              className="text-center px-3 py-2 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              Register Operator
            </Link>
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              className="text-center px-3 py-2 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              Admin Console
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
