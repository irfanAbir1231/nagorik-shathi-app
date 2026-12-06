'use client';

import { useEffect, useRef, useState } from 'react';
import { useLocale } from 'next-intl';

export interface Metric {
  readonly key: string;
  readonly value: number;
  readonly label: string;
  /** Text after the number, e.g. "+" or "/ 64". */
  readonly suffix?: string;
  /** Text before the number, e.g. "৳". */
  readonly prefix?: string;
  readonly unit?: string;
}

function CountUp({ value, locale }: { readonly value: number; readonly locale: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const format = (n: number) => new Intl.NumberFormat(locale === 'bn' ? 'bn-BD' : 'en-BD').format(Math.round(n));
  // Starts at the final value so no-JS, reduced-motion and crawlers all see the real number.
  const [shown, setShown] = useState(value);

  useEffect(() => {
    const node = ref.current;
    if (!node || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        const start = performance.now();
        const duration = 1400;
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / duration);
          setShown(value * (1 - Math.pow(1 - t, 3)));
          if (t < 1) frame = requestAnimationFrame(tick);
        };
        setShown(0);
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value]);

  return <span ref={ref}>{format(shown)}</span>;
}

/** The impact strip: large numbers with a label each, divided by thin rules. */
export function ImpactMetrics({ metrics }: { readonly metrics: readonly Metric[] }) {
  const locale = useLocale();
  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-4 lg:gap-x-0">
      {metrics.map((m, i) => (
        <div key={m.key} className="relative flex flex-col gap-1 lg:border-s lg:border-stroke-subtle lg:ps-8 lg:first:border-s-0 lg:first:ps-0">
          {i > 0 ? (
            <span aria-hidden="true" className="absolute -start-2.5 top-1 hidden items-center gap-0.5 lg:flex">
              <span className="h-3 w-3 rounded-full bg-accent-sun" />
              <span className="h-3 w-1.5 rounded-e-full bg-surface-brand" />
            </span>
          ) : null}
          <dd className="order-1 type-display-sm tabular text-text-primary">
            {m.prefix ? <span>{m.prefix} </span> : null}
            <CountUp value={m.value} locale={locale} />
            {m.suffix ? <span className="type-heading-sm"> {m.suffix}</span> : null}
            {m.unit ? <span className="type-label-md block text-text-secondary">{m.unit}</span> : null}
          </dd>
          <dt className="order-2 type-body-md text-text-secondary">{m.label}</dt>
        </div>
      ))}
    </dl>
  );
}
