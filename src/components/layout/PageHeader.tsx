import type { ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';

/**
 * The blue banner at the top of every signed-in screen, matching the dashboard
 * and the landing page: deep-blue gradient, two soft circles, white title.
 */
export function PageHeader({
  title,
  subtitle,
  action,
  className,
}: {
  readonly title: string;
  readonly subtitle?: string;
  readonly action?: ReactNode;
  readonly className?: string;
}) {
  return (
    <header className={cn('bg-hero relative overflow-hidden rounded-xl px-5 py-6 shadow-elev-3 md:px-8 md:py-8', className)}>
      <div aria-hidden="true" className="absolute -end-12 -top-16 h-52 w-52 rounded-full bg-white/10" />
      <div aria-hidden="true" className="absolute -bottom-20 end-32 h-44 w-44 rounded-full bg-accent-sun/15" />
      <div className="relative flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="type-display-sm text-white">{title}</h1>
          {subtitle ? <p className="type-body-lg mt-2 max-w-text text-white/90">{subtitle}</p> : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
    </header>
  );
}
