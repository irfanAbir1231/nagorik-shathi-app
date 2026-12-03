import { getTranslations } from 'next-intl/server';

/**
 * Shown while any signed-in page fetches its data, so the screen is never blank.
 * One file covers the whole `(app)` group; a page can add its own `loading.tsx`
 * for a closer match. Shapes only, no text, and no motion for people who ask
 * for less of it.
 */
export default async function Loading() {
  const t = await getTranslations('common');
  const bar = 'rounded-md bg-ramp-neutral-200 motion-safe:animate-pulse';
  return (
    <div role="status" aria-live="polite" className="flex flex-col gap-6">
      <span className="sr-only">{t('loading')}</span>
      <div className={`${bar} h-28 rounded-xl`} aria-hidden="true" />
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
        {[0, 1, 2, 3, 4, 5].map((n) => (
          <div key={n} className={`${bar} h-24 rounded-lg`} />
        ))}
      </div>
    </div>
  );
}
