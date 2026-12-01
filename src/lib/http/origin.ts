import { isMobileClient } from './mobile';

/**
 * Cross-site request forgery guard for routes that turn posted credentials into
 * a session (Google, email) without there being a session to protect yet.
 *
 * A browser request is accepted only when it is JSON and comes from this site's
 * own pages:
 *  • `Origin` is set by the browser, cannot be forged by a page, and must name
 *    the host being called.
 *  • `Sec-Fetch-Site`, where the browser sends it, must say `same-origin`.
 *  • A JSON content type cannot be sent cross-site without a CORS preflight,
 *    which this app never grants.
 */
export function isSameOriginBrowser(request: Request): boolean {
  const origin = request.headers.get('origin');
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  if (!origin || !host) return false;

  const site = request.headers.get('sec-fetch-site');
  if (site && site !== 'same-origin') return false;
  if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) return false;

  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** The native app, or this website's own pages. */
export function isTrustedClient(request: Request): boolean {
  return isMobileClient(request) || isSameOriginBrowser(request);
}
