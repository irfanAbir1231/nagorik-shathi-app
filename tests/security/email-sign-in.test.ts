import { describe, expect, it, vi } from 'vitest';
import { classifyFirebaseError, FirebaseAuth, FirebaseAuthError } from '@/modules/auth/firebase';
import { emailIdentity, identityEmail, publicPhone, signInMethod } from '@/modules/auth/identity';
import { maskPhone } from '@/modules/admin/user-admin';
import { normalisePhone } from '@/lib/format/numerals';

const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

describe('email account identity', () => {
  const identity = emailIdentity('  Rahima@Example.com ');

  it('is one account however the address is typed, and never a phone number', () => {
    expect(identity).toBe('email:rahima@example.com');
    expect(identityEmail(identity)).toBe('rahima@example.com');
    expect(identityEmail('01712345678')).toBeNull();
    expect(normalisePhone(identity)).toBeFalsy();
  });

  it('is not shown as a phone number', () => {
    expect(signInMethod(identity)).toBe('email');
    expect(publicPhone(identity)).toBe('');
    expect(maskPhone(identity)).toBe('Email');
  });
});

describe('Firebase email accounts', () => {
  it('creates the account, names it and emails the verification link in the chosen language', async () => {
    const fetchImpl = vi.fn(async (_url: string | URL | Request, _init?: RequestInit) => reply({ idToken: 'tok' }));
    await new FirebaseAuth('key', fetchImpl).register('a@b.com', 'secret1', 'Rahima', 'bn');

    expect(fetchImpl.mock.calls.map(([url]) => String(url).split(/[:?]/)[2])).toEqual(['signUp', 'update', 'sendOobCode']);
    const [, last] = fetchImpl.mock.calls[2]!;
    expect(JSON.parse(String(last!.body))).toEqual({ requestType: 'VERIFY_EMAIL', idToken: 'tok' });
    expect((last!.headers as Record<string, string>)['X-Firebase-Locale']).toBe('bn');
  });

  it('reports whether the address is verified', async () => {
    const fetchImpl = vi.fn(async (url: string | URL | Request) =>
      String(url).includes(':lookup')
        ? reply({ users: [{ emailVerified: false, displayName: 'Rahima' }] })
        : reply({ idToken: 'tok' }),
    );
    await expect(new FirebaseAuth('key', fetchImpl).signIn('a@b.com', 'secret1')).resolves.toEqual({
      idToken: 'tok',
      emailVerified: false,
      name: 'Rahima',
    });
  });

  it('names each failure', async () => {
    const fetchImpl = vi.fn(async () => reply({ error: { message: 'INVALID_LOGIN_CREDENTIALS' } }, 400));
    await expect(new FirebaseAuth('key', fetchImpl).signIn('a@b.com', 'nope12')).rejects.toBeInstanceOf(
      FirebaseAuthError,
    );
    expect(classifyFirebaseError('EMAIL_EXISTS')).toBe('email_exists');
    expect(classifyFirebaseError('WEAK_PASSWORD : Password should be at least 6 characters')).toBe('weak_password');
    expect(classifyFirebaseError('TOO_MANY_ATTEMPTS_TRY_LATER : wait')).toBe('too_many_attempts');
    expect(classifyFirebaseError('API key not valid')).toBe('unavailable');
  });
});
