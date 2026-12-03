import type { MetadataRoute } from 'next';
import { siteUrl } from '@/lib/config/site';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        // Signed-in screens, staff screens and the API are not for search results.
        disallow: ['/api/', '/bn/admin', '/en/admin', '/bn/dashboard', '/en/dashboard', '/bn/chat', '/en/chat', '/bn/login', '/en/login'],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
