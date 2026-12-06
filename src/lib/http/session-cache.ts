import { cache } from 'react';
import { eq } from 'drizzle-orm';
import { db } from '@/lib/db/client';
import { users, userProfiles, userSettings } from '@/lib/db/schema';
import { decryptStringArray } from '@/lib/security/field-encryption';
import { getSession, type FullSession } from './session';

/**
 * `getFullSession` for website pages and layouts: the same result, built for page
 * rendering.
 *
 *  - Run once per request. A single page load asks for the session from the root
 *    layout, the section layout and the page itself.
 *  - The user, profile and settings rows are fetched together, not one after the
 *    other. Against a remote database each query is a network round trip, so
 *    three in a row cost three round trips on every page change.
 *
 * API routes keep using `getFullSession` directly; it is unchanged.
 */
async function loadFullSession(): Promise<FullSession | null> {
  const session = await getSession();
  if (!session) return null;

  const [[user], [profile], [settings]] = await Promise.all([
    db.select().from(users).where(eq(users.id, session.userId)).limit(1),
    db.select().from(userProfiles).where(eq(userProfiles.userId, session.userId)).limit(1),
    db.select().from(userSettings).where(eq(userSettings.userId, session.userId)).limit(1),
  ]);
  // The token is valid but the account is gone or suspended: treat as signed
  // out rather than letting a stale token grant access for its full lifetime.
  if (!user || user.status !== 'active') return null;

  return {
    ...session,
    role: user.role,
    name: user.name,
    locale: user.language,
    user,
    profile: profile ? { ...profile, medicalConditions: decryptStringArray(profile.medicalConditions) } : null,
    settings: settings ?? null,
  };
}

export const getFullSessionOnce = cache(loadFullSession);
