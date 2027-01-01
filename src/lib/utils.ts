import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { DataSourceType, ReportStatus, UpdateSeverity } from './types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNgn(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) {
    return 'Not reported';
  }
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatRelativeTime(iso: string | null | undefined): string {
  if (!iso) return 'Unknown';
  const date = new Date(iso);
  const diffMs = Date.now() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  return `${diffDays}d ago`;
}

export const DATA_SOURCE_META: Record<
  DataSourceType,
  { label: string; shortLabel: string; className: string; description: string }
> = {
  live_gps: {
    label: 'Live GPS Feed',
    shortLabel: 'LIVE GPS',
    className: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    description: 'Verified real-time position received from an authorised operator GPS feed.',
  },
  operator_verified: {
    label: 'Operator Verified',
    shortLabel: 'VERIFIED',
    className: 'bg-blue-50 text-blue-900 border-blue-200',
    description: 'Published or confirmed directly by an approved transport operator.',
  },
  corroborated: {
    label: 'Corroborated',
    shortLabel: 'CORROBORATED',
    className: 'bg-teal-50 text-teal-800 border-teal-200',
    description: 'Confirmed independently by multiple passenger reports.',
  },
  scheduled: {
    label: 'Scheduled Reference',
    shortLabel: 'SCHEDULED',
    className: 'bg-slate-100 text-slate-700 border-slate-200',
    description: 'Based on published timetable or reference corridor geometry, not live GPS.',
  },
  estimated: {
    label: 'Estimated',
    shortLabel: 'ESTIMATED',
    className: 'bg-amber-50 text-amber-900 border-amber-200',
    description: 'Indicative estimate derived from corridor distance and typical operating windows.',
  },
  passenger_reported: {
    label: 'Passenger Reported',
    shortLabel: 'COMMUNITY',
    className: 'bg-orange-50 text-orange-900 border-orange-200',
    description: 'Submitted by commuters and not yet verified by an operator.',
  },
  stale: {
    label: 'Stale Data',
    shortLabel: 'STALE',
    className: 'bg-zinc-100 text-zinc-600 border-zinc-300',
    description: 'Older than the freshness window; confirm locally before travelling.',
  },
  demo_placeholder: {
    label: 'DEMO Placeholder',
    shortLabel: 'DEMO',
    className: 'bg-slate-100 text-slate-800 border-slate-300',
    description: 'Sample development data shown while official operator API access is pending.',
  },
};

export const REPORT_STATUS_META: Record<
  ReportStatus,
  { label: string; className: string }
> = {
  pending: { label: 'Pending Review', className: 'bg-amber-50 text-amber-800 border-amber-200' },
  community_reported: { label: 'Community Reported', className: 'bg-orange-50 text-orange-800 border-orange-200' },
  corroborated: { label: 'Corroborated', className: 'bg-teal-50 text-teal-800 border-teal-200' },
  operator_verified: { label: 'Operator Verified', className: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  stale: { label: 'Stale', className: 'bg-slate-100 text-slate-600 border-slate-200' },
  removed: { label: 'Removed', className: 'bg-red-50 text-red-700 border-red-200' },
};

export const SEVERITY_META: Record<
  UpdateSeverity,
  { label: string; className: string }
> = {
  info: { label: 'Info', className: 'bg-blue-50 text-blue-800 border-blue-200' },
  advisory: { label: 'Advisory', className: 'bg-slate-100 text-slate-800 border-slate-200' },
  minor_delay: { label: 'Minor Delay', className: 'bg-amber-50 text-amber-800 border-amber-200' },
  major_delay: { label: 'Major Delay', className: 'bg-orange-100 text-orange-900 border-orange-300' },
  disruption: { label: 'Disruption', className: 'bg-red-50 text-red-800 border-red-200' },
  service_restored: { label: 'Restored', className: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
};
