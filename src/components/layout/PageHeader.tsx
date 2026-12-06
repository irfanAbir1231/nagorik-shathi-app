import type { ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';

/**
 * Page heading for every signed-in screen: an editorial title block on the page
 * itself (no coloured banner), like a section opener on the public site.
 */
export function PageHeader({
  title,
  subtitle,
  eyebrow,
  action,
  className,
}: {
  readonly title: string;
  readonly subtitle?: string;
  readonly eyebrow?: string;
  readonly action?: ReactNode;
  readonly className?: string;
}) {
  return (
    <header className={cn('flex flex-wrap items-end justify-between gap-4 border-b border-stroke-subtle pb-6', className)}>
      <div className="min-w-0">
        {eyebrow ? <p className="type-label-lg text-text-brand">{eyebrow}</p> : null}
        <h1 className={cn('type-display-sm text-text-primary lg:type-display-lg', eyebrow && 'mt-2')}>{title}</h1>
        {subtitle ? <p className="type-body-lg mt-3 max-w-text text-text-secondary">{subtitle}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </header>
  );
}
