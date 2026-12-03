import type { ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';

/**
 * Small building blocks at the reference admin's size: 36 px controls, 8-10 px
 * corners, 13 px text. Class strings are exported so server pages and client
 * components share one look.
 */

const FOCUS = 'focus-visible:outline-2 focus-visible:outline-stroke-focus focus-visible:outline-offset-2';

/** A bordered toolbar button (Filter, Sort, Export). */
export const toolbarButton = cn(
  'inline-flex h-9 shrink-0 items-center gap-2 rounded-lg border border-stroke-default bg-surface px-3 text-[13px] font-medium text-text-primary hover:bg-surface-sunken disabled:cursor-not-allowed disabled:opacity-50',
  FOCUS,
);

/** The filled primary action (the reference's black "Add New Product"). */
export const primaryButton = cn(
  'inline-flex h-9 shrink-0 items-center gap-2 rounded-lg bg-surface-brand px-4 text-[13px] font-medium text-text-on-brand hover:opacity-90 disabled:opacity-50',
  FOCUS,
);

/** A toolbar toggle: looks like a button, reads as on/off. */
export const toolbarToggle = (on: boolean) =>
  cn(
    'inline-flex h-9 shrink-0 items-center gap-2 rounded-lg border px-3 text-[13px] font-medium',
    on
      ? 'border-stroke-brand bg-surface-brand-subtle text-text-brand'
      : 'border-stroke-default bg-surface text-text-primary hover:bg-surface-sunken',
    FOCUS,
  );

export const toolbarSelect = cn(
  'h-9 rounded-lg border border-stroke-default bg-surface px-3 text-[13px] font-medium text-text-primary',
  FOCUS,
);

export const toolbarSearch = cn(
  'h-9 w-full rounded-lg border border-stroke-default bg-surface ps-9 pe-3 text-[13px] text-text-primary placeholder:text-text-tertiary',
  FOCUS,
);

/** Square page buttons in the pager. */
export const pagerButton = cn(
  'flex h-8 min-w-8 items-center justify-center rounded-lg border border-stroke-subtle px-2 text-[13px] font-medium tabular text-text-secondary hover:bg-surface-sunken disabled:cursor-not-allowed disabled:opacity-40',
  FOCUS,
);
export const pagerActive = '!border-transparent !bg-surface-brand !text-text-on-brand hover:!bg-surface-brand';

export const tableHeadCell = 'px-4 py-2.5 text-start text-[12.5px] font-medium text-text-secondary';
export const tableCell = 'px-4 py-2.5 text-[13px]';

export type PillTone = 'neutral' | 'brand' | 'success' | 'warning' | 'error' | 'info';

const PILL_TONES: Record<PillTone, string> = {
  neutral: 'bg-surface-sunken text-text-secondary',
  brand: 'bg-ramp-info-100 text-text-brand',
  success: 'bg-ramp-success-100 text-text-success',
  warning: 'bg-ramp-warning-100 text-text-warning',
  error: 'bg-ramp-error-100 text-text-error',
  info: 'bg-ramp-info-100 text-text-link',
};

/** A status pill with a soft background and small rounded-rectangle corners (the reference's "In Stock"). */
export function StatusPill({
  tone = 'neutral',
  icon,
  children,
  className,
}: {
  readonly tone?: PillTone;
  readonly icon?: ReactNode;
  readonly children: ReactNode;
  readonly className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 whitespace-nowrap rounded-[6px] px-2 py-0.5 text-[12px] font-medium leading-5',
        PILL_TONES[tone],
        className,
      )}
    >
      {icon ? (
        <span aria-hidden="true" className="shrink-0">
          {icon}
        </span>
      ) : null}
      {children}
    </span>
  );
}
