import type { NextRequest } from 'next/server';
import { ok, readJson, handle } from '@/lib/http/response';
import { guardRateLimit } from '@/lib/http/rate-limit';
import { emailAuthFor, emailUnavailable, firebaseFailure } from '@/lib/http/firebase-errors';
import { emailRegisterSchema } from '@/lib/validation/schemas';

/**
 * POST /api/v1/auth/email/register — `{ email, password, name, language }`
 *
 * Creates the Firebase account and emails a verification link. Nothing is
 * stored here until the person signs in with a verified address.
 */
export async function POST(request: NextRequest) {
  return handle(async () => {
    const limited = await guardRateLimit(request, 'auth');
    if (!limited.ok) return limited.response;

    const firebase = emailAuthFor(request);
    if (!firebase) return emailUnavailable();
    const body = emailRegisterSchema.parse(await readJson(request));

    try {
      await firebase.register(body.email, body.password, body.name, body.language);
      return ok({ verificationSent: true }, { status: 201 });
    } catch (error) {
      return firebaseFailure(error);
    }
  }, 'auth/email/register');
}

export const dynamic = 'force-dynamic';
