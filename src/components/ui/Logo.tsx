import React from 'react';
import { cn } from '@/lib/utils';

interface LogoProps {
  variant?: 'light' | 'dark';
  className?: string;
}

export function Logo({ variant = 'light', className }: LogoProps) {
  const isDarkBg = variant === 'dark';
  return (
    <span className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <svg
        width="34"
        height="34"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          width="36"
          height="36"
          rx="9"
          fill={isDarkBg ? '#EA580C' : '#0B1F3A'}
        />
        {/* Transit route corridor path */}
        <path
          d="M9 24.5C12.5 24.5 12.5 11.5 18 11.5C23.5 11.5 23.5 24.5 27 24.5"
          stroke={isDarkBg ? '#FFFFFF' : '#EA580C'}
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <circle cx="9" cy="24.5" r="2.6" fill="#FFFFFF" />
        <circle cx="18" cy="11.5" r="2.6" fill="#FFFFFF" />
        <circle
          cx="27"
          cy="24.5"
          r="2.6"
          fill={isDarkBg ? '#0B1F3A' : '#EA580C'}
          stroke="#FFFFFF"
          strokeWidth="1.4"
        />
      </svg>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            'text-[18px] font-extrabold tracking-tight',
            isDarkBg ? 'text-white' : 'text-[#0B1F3A]'
          )}
        >
          LiveBus<span className="text-[#EA580C] ml-1">NG</span>
        </span>
        <span
          className={cn(
            'text-[10px] font-medium tracking-wide mt-0.5',
            isDarkBg ? 'text-slate-300' : 'text-slate-500'
          )}
        >
          Move Smarter. Travel Better.
        </span>
      </span>
    </span>
  );
}
