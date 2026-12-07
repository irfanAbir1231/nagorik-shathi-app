import { useTranslations } from 'next-intl';

/**
 * Grey shapes shown where a page's data is still on its way. The header, title
 * and search bar around it are drawn at once; only this block waits. Shapes
 * only, and no motion for people who ask for less of it.
 */
export function ContentSkeleton({ rows = 6 }: { readonly rows?: number }) {
  const t = useTranslations('common');
  const bar = 'rounded-md bg-ramp-neutral-200 motion-safe:animate-pulse';
  return (
    <div role="status" aria-live="polite" className="flex min-h-[60vh] flex-col gap-6">
      <span className="sr-only">{t('loading')}</span>
      <div className={`${bar} h-28 rounded-xl`} aria-hidden="true" />
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
        {Array.from({ length: rows }, (_, n) => (
          <div key={n} className={`${bar} h-24 rounded-lg`} />
        ))}
      </div>
    </div>
  );
}
