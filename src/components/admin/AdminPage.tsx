import type { ReactNode } from 'react';
import { Num } from '@/components/primitives/Money';

/**
 * Building blocks shared by the Administration pages: a page header with its
 * actions, a strip of key numbers, and a titled panel. Plain server components,
 * styled with the Nagorik Shathi web palette.
 */

export function AdminPageHeader({
  title,
  description,
  actions,
}: {
  readonly title: string;
  readonly description?: ReactNode;
  readonly actions?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0">
        <h1 className="type-heading-lg text-text-primary">{title}</h1>
        {description ? <p className="type-body-md mt-1 text-text-secondary">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}

export type StatTone = 'neutral' | 'success' | 'warning' | 'error';

const TONE_TEXT: Record<StatTone, string> = {
  neutral: 'text-text-primary',
  success: 'text-text-success',
  warning: 'text-text-warning',
  error: 'text-text-error',
};

const TONE_PILL: Record<StatTone, string> = {
  neutral: 'bg-surface-sunken text-text-secondary',
  success: 'bg-ramp-success-100 text-text-success',
  warning: 'bg-ramp-warning-100 text-text-warning',
  error: 'bg-ramp-error-100 text-text-error',
};

export interface StatItem {
  readonly label: string;
  readonly value: number;
  /** A short note under the number, shown as a small pill. */
  readonly hint?: string;
  readonly tone?: StatTone;
}

/** Key numbers in one bordered card, divided by thin rules. */
export function StatStrip({ items }: { readonly items: readonly StatItem[] }) {
  return (
    <dl className="grid grid-cols-2 overflow-hidden rounded-2xl border border-stroke-subtle bg-surface lg:grid-cols-5">
      {items.map((item, i) => (
        <div
          key={item.label}
          className={`flex flex-col gap-1 p-5 ${i > 0 ? 'border-t border-stroke-subtle lg:border-s lg:border-t-0' : ''} ${i % 2 === 1 ? 'border-s border-stroke-subtle lg:border-s' : ''}`}
        >
          <dt className="type-body-md text-text-secondary">{item.label}</dt>
          <dd className={`type-display-sm tabular ${TONE_TEXT[item.tone ?? 'neutral']}`}>
            <Num value={item.value} />
          </dd>
          {item.hint ? (
            <dd className={`mt-1 w-fit rounded-pill px-2.5 py-0.5 type-label-md ${TONE_PILL[item.tone ?? 'neutral']}`}>{item.hint}</dd>
          ) : null}
        </div>
      ))}
    </dl>
  );
}

/** A titled, bordered card. */
export function Panel({
  title,
  description,
  actions,
  children,
  flush = false,
}: {
  readonly title: string;
  readonly description?: ReactNode;
  readonly actions?: ReactNode;
  readonly children: ReactNode;
  /** No inner padding: for lists and tables that run edge to edge. */
  readonly flush?: boolean;
}) {
  return (
    <section className="flex flex-col overflow-hidden rounded-2xl border border-stroke-subtle bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stroke-subtle px-5 py-4">
        <div className="min-w-0">
          <h2 className="type-heading-sm text-text-primary">{title}</h2>
          {description ? <p className="type-body-md mt-0.5 text-text-secondary">{description}</p> : null}
        </div>
        {actions}
      </div>
      <div className={flush ? '' : 'p-5'}>{children}</div>
    </section>
  );
}
