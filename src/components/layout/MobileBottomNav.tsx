'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Compass, Home, Map, User, Wallet } from 'lucide-react';
import { cn } from '@/lib/utils';

const ITEMS = [
  { href: '/', label: 'Home', icon: Home, match: (p: string) => p === '/' },
  { href: '/routes', label: 'Explore', icon: Compass, match: (p: string) => p.startsWith('/routes') || p.startsWith('/updates') },
  { href: '/track/bus', label: 'Maps', icon: Map, match: (p: string) => p.startsWith('/track') },
  { href: '/payments', label: 'Wallet', icon: Wallet, match: (p: string) => p.startsWith('/payments') },
  { href: '/dashboard', label: 'Profile', icon: User, match: (p: string) => p.startsWith('/dashboard') || p.startsWith('/login') },
];

export function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="lg:hidden fixed bottom-0 inset-x-0 z-50 bg-white/95 backdrop-blur-md border-t border-slate-200 px-2 py-1.5"
    >
      <div className="grid grid-cols-5 gap-1 max-w-md mx-auto">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          const active = item.match(pathname);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex flex-col items-center justify-center py-1 rounded-lg text-[11px] font-semibold transition-colors',
                active ? 'text-[#EA580C] bg-orange-50/70' : 'text-slate-600 hover:text-[#0B1F3A]'
              )}
            >
              <Icon className="w-5 h-5 mb-0.5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
