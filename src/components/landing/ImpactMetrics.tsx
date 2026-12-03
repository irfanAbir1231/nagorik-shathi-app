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

/** The impact strip: big counters with a label each. */
export function ImpactMetrics({ metrics }: { readonly metrics: readonly Metric[] }) {
  const locale = useLocale();
  return (
    <dl className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
      {metrics.map((m) => (
        <div key={m.key} className="flex flex-col gap-1 rounded-xl border border-stroke-subtle bg-surface p-4 shadow-elev-1">
          <dd className="order-1 type-heading-lg tabular text-text-brand">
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
