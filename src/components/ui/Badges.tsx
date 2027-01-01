import React from 'react';
import { DATA_SOURCE_META, REPORT_STATUS_META, SEVERITY_META, cn } from '@/lib/utils';
import type { DataSourceType, ReportStatus, UpdateSeverity } from '@/lib/types';

export function DataSourceBadge({
  source,
  compact = false,
  className,
}: {
  source: DataSourceType;
  compact?: boolean;
  className?: string;
}) {
  const meta = DATA_SOURCE_META[source] ?? DATA_SOURCE_META.scheduled;
  return (
    <span
      title={meta.description}
      className={cn(
        'inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold tracking-wide whitespace-nowrap',
        meta.className,
        className
      )}
    >
      {compact ? meta.shortLabel : meta.label}
    </span>
  );
}

export function ReportStatusBadge({
  status,
  className,
}: {
  status: ReportStatus;
  className?: string;
}) {
  const meta = REPORT_STATUS_META[status] ?? REPORT_STATUS_META.community_reported;
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold tracking-wide whitespace-nowrap',
        meta.className,
        className
      )}
    >
      {meta.label}
    </span>
  );
}

export function SeverityBadge({
  severity,
  className,
}: {
  severity: UpdateSeverity;
  className?: string;
}) {
  const meta = SEVERITY_META[severity] ?? SEVERITY_META.info;
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold tracking-wide whitespace-nowrap',
        meta.className,
        className
      )}
    >
      {meta.label}
    </span>
  );
}
