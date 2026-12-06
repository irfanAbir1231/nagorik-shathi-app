/* eslint-disable no-console */
import './load-env';
import { eq } from 'drizzle-orm';
import { db, initialisePragmas, sqlClient } from '../src/lib/db/client';
import * as s from '../src/lib/db/schema';
import { hashSecret } from '../src/lib/security/hash';

/**
 * Creates two sign-in accounts for LOCAL testing only:
 *   citizen        01700000001 / PIN 123456
 *   administrator  01700000002 / PIN 123456
 *
 * Refuses to run unless DATABASE_URL is a local file, so it can never write
 * to the production database. Safe to run again: existing accounts are kept
 * and their PIN is reset.
 */
const url = process.env.DATABASE_URL ?? '';
if (!url.startsWith('file:')) {
  console.error(`Refusing to run: DATABASE_URL is not a local file (${url.slice(0, 12)}…).`);
  process.exit(1);
}

const PIN = '123456';
const ACCOUNTS = [
  { phone: '01700000001', name: 'Test Citizen', role: 'citizen' },
  { phone: '01700000002', name: 'Test Administrator', role: 'administrator' },
] as const;

async function main() {
  await initialisePragmas();
  const pinHash = await hashSecret(PIN);
  for (const a of ACCOUNTS) {
    const [existing] = await db.select({ id: s.users.id }).from(s.users).where(eq(s.users.phone, a.phone)).limit(1);
    if (existing) {
      await db
        .update(s.users)
        .set({ pinHash, role: a.role, status: 'active', failedPinAttempts: 0, lockedUntil: null })
        .where(eq(s.users.id, existing.id));
      console.log(`updated  ${a.role.padEnd(14)} ${a.phone}`);
      continue;
    }
    const [user] = await db
      .insert(s.users)
      .values({ phone: a.phone, name: a.name, pinHash, role: a.role, language: 'en', phoneVerifiedAt: new Date() })
      .returning();
    await db.insert(s.userSettings).values({ userId: user!.id });
    await db.insert(s.userProfiles).values({ userId: user!.id, citizenship: 'bangladeshi', shareHealthData: false });
    console.log(`created  ${a.role.padEnd(14)} ${a.phone}`);
  }
  console.log(`PIN for both: ${PIN}`);
  sqlClient.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
