import type { ReactNode } from 'react';
import { Num } from '@/components/primitives/Money';

/**
 * Building blocks shared by the Administration pages, at the reference admin's
 * size: a plain header, a strip of key numbers in one bordered card, and a
 * titled panel. The page title itself is shown in the shell's top bar; the h1
 * here stays in the document (screen-reader only) so every page keeps one.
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
  // Only the screen-reader title: no empty row above the content.
  if (!description && !actions) return <h1 className="sr-only">{title}</h1>;
  return (
    <header className="flex flex-wrap items-center justify-between gap-3">
      <h1 className="sr-only">{title}</h1>
      {description ? <p className="min-w-0 max-w-3xl type-body-md text-text-secondary">{description}</p> : <span />}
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
  readonly suffix?: string;
  /** A short note beside the number, shown as a small pill (the reference's "+9%"). */
  readonly hint?: string;
  readonly tone?: StatTone;
}

/** Key numbers in one bordered card, divided by thin rules. */
export function StatStrip({ items }: { readonly items: readonly StatItem[] }) {
  return (
    <dl className="grid grid-cols-2 overflow-hidden rounded-xl border border-stroke-subtle bg-surface lg:grid-cols-5">
      {items.map((item, i) => (
        <div
          key={item.label}
          className={`flex flex-col gap-2 px-5 py-4 ${i > 0 ? 'border-t border-stroke-subtle lg:border-s lg:border-t-0' : ''} ${i % 2 === 1 ? 'border-s border-stroke-subtle' : ''}`}
        >
          <dt className="text-[13px] text-text-secondary">{item.label}</dt>
          <div className="flex items-center gap-2">
            <dd className={`type-display-sm tabular leading-none ${TONE_TEXT[item.tone ?? 'neutral']}`}>
              <Num value={item.value} />{item.suffix}
            </dd>
            {item.hint ? (
              <dd className={`rounded-[6px] px-1.5 py-0.5 text-[12px] font-medium leading-4 ${TONE_PILL[item.tone ?? 'neutral']}`}>{item.hint}</dd>
            ) : null}
          </div>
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
    <section className="flex flex-col overflow-hidden rounded-xl border border-stroke-subtle bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stroke-subtle px-5 py-3.5">
        <div className="min-w-0">
          <h2 className="type-heading-sm text-text-primary">{title}</h2>
          {description ? <p className="mt-0.5 type-body-md text-text-secondary">{description}</p> : null}
        </div>
        {actions}
      </div>
      <div className={flush ? '' : 'p-4'}>{children}</div>
    </section>
  );
}
