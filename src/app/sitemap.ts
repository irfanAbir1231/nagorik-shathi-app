import type { MetadataRoute } from 'next';
import { routing } from '@/i18n/routing';
import { PUBLIC_PATHS, siteUrl } from '@/lib/config/site';

/** Every public page in both languages, each pointing at its translation. */
export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLIC_PATHS.flatMap((path) =>
    routing.locales.map((locale) => ({
      url: `${siteUrl}/${locale}${path}`,
      changeFrequency: path === '' ? ('weekly' as const) : ('yearly' as const),
      priority: path === '' ? 1 : 0.5,
      alternates: {
        languages: Object.fromEntries(routing.locales.map((l) => [l === 'bn' ? 'bn-BD' : 'en-BD', `${siteUrl}/${l}${path}`])),
      },
    })),
  );
}
