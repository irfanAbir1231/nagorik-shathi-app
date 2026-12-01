import { describe, it, expect } from 'vitest';
import { isSameOriginBrowser, isTrustedClient } from '@/lib/http/origin';

const req = (headers: Record<string, string>) => new Request('https://site.test/api', { method: 'POST', headers });
const own = { origin: 'https://site.test', host: 'site.test', 'content-type': 'application/json' };

describe('sign-in request origin guard', () => {
  it('accepts a JSON request from this site', () => {
    expect(isSameOriginBrowser(req(own))).toBe(true);
    expect(isSameOriginBrowser(req({ ...own, 'sec-fetch-site': 'same-origin' }))).toBe(true);
  });

  it('uses the forwarded host behind a proxy', () => {
    expect(isSameOriginBrowser(req({ ...own, host: 'internal', 'x-forwarded-host': 'site.test' }))).toBe(true);
  });

  it('refuses another site, including a sibling subdomain', () => {
    expect(isSameOriginBrowser(req({ ...own, origin: 'https://evil.test' }))).toBe(false);
    expect(isSameOriginBrowser(req({ ...own, origin: 'https://a.site.test' }))).toBe(false);
    expect(isSameOriginBrowser(req({ ...own, 'sec-fetch-site': 'cross-site' }))).toBe(false);
    expect(isSameOriginBrowser(req({ ...own, origin: 'null' }))).toBe(false);
  });

  it('refuses a request with no origin or a form content type', () => {
    expect(isSameOriginBrowser(req({ host: 'site.test', 'content-type': 'application/json' }))).toBe(false);
    expect(isSameOriginBrowser(req({ ...own, 'content-type': 'text/plain' }))).toBe(false);
  });

  it('still trusts the native app', () => {
    expect(isTrustedClient(req({ 'x-client': 'mobile' }))).toBe(true);
    expect(isTrustedClient(req({}))).toBe(false);
  });
});
