import { env } from './env';

/** Address used when SITE_URL is not set: the deployment already named in the discovery bot's user agent. */
const FALLBACK = 'https://nagorik-shathi-app.vercel.app';

export const siteUrl = (env.SITE_URL ?? FALLBACK).replace(/\/+$/, '');

/** Pages anyone can open without signing in. Programme pages are not listed: they need a sign-in today. */
export const PUBLIC_PATHS = ['', '/nagorik-shathi', '/about', '/contact', '/support', '/terms', '/privacy'] as const;
