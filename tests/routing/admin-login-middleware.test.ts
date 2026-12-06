import { describe, it, expect, vi } from 'vitest';
import { NextRequest, NextResponse } from 'next/server.js';

// next-intl's middleware does not resolve under Vitest and is not what is tested
// here: stand in a pass-through so only our own routing rules run.
vi.mock('next-intl/middleware', () => ({ default: () => () => NextResponse.next() }));

const { default: middleware } = await import('@/middleware');
import { signAccessToken, COOKIE_NAMES } from '@/lib/security/tokens';

/**
 * The staff sign-in screen lives under /admin by URL but must be reachable
 * without a session. These tests pin the carve-out and make sure it did not
 * weaken the /admin guard itself.
 */

const BASE = 'http://localhost:3000';

async function run(path: string, role?: 'citizen' | 'administrator') {
  const headers = new Headers();
  if (role) {
    const token = await signAccessToken({ userId: 'u1', role, name: 'Test', locale: 'en' });
    headers.set('cookie', `${COOKIE_NAMES.access}=${token}`);
  }
  return middleware(new NextRequest(`${BASE}${path}`, { headers }));
}

const location = (res: Response) => res.headers.get('location');

describe('middleware: /admin/login', () => {
  it('lets a signed-out visitor open the staff sign-in screen', async () => {
    const res = await run('/en/admin/login');
    expect(location(res)).toBeNull();
  });

  it('sends a signed-out visitor from /admin to the STAFF sign-in, keeping the destination', async () => {
    const res = await run('/en/admin/users');
    const url = new URL(location(res) ?? '');
    expect(url.pathname).toBe('/en/admin/login');
    expect(url.searchParams.get('next')).toBe('/admin/users');
  });

  it('still sends a signed-out visitor from citizen pages to the citizen sign-in', async () => {
    const res = await run('/en/dashboard');
    expect(new URL(location(res) ?? '').pathname).toBe('/en/login');
  });

  it('keeps a signed-in citizen out of /admin', async () => {
    const res = await run('/en/admin', 'citizen');
    const url = new URL(location(res) ?? '');
    expect(url.pathname).toBe('/en/dashboard');
    expect(url.searchParams.get('denied')).toBe('admin');
  });

  it('lets a signed-in administrator into /admin', async () => {
    const res = await run('/en/admin', 'administrator');
    expect(location(res)).toBeNull();
  });

  it('keeps a search or filter through sign-in, and drops the renew marker', async () => {
    const res = await run('/en/opportunities?q=widow+allowance&renewed=1');
    const url = new URL(location(res) ?? '');
    expect(url.pathname).toBe('/en/login');
    expect(url.searchParams.get('next')).toBe('/opportunities?q=widow+allowance');
  });
});
