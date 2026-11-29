import type { NextRequest } from 'next/server';
import { ok, readJson, handle } from '@/lib/http/response';
import { guardRateLimit } from '@/lib/http/rate-limit';
import { emailAuthFor, emailUnavailable, firebaseFailure } from '@/lib/http/firebase-errors';
import { emailResetSchema } from '@/lib/validation/schemas';
import { FirebaseAuthError } from '@/modules/auth/firebase';

/**
 * POST /api/v1/auth/email/reset — `{ email, language }`
 *
 * Emails a password reset link. The answer is the same whether or not the
 * address has an account.
 */
export async function POST(request: NextRequest) {
  return handle(async () => {
    const limited = await guardRateLimit(request, 'auth');
    if (!limited.ok) return limited.response;

    const firebase = emailAuthFor(request);
    if (!firebase) return emailUnavailable();
    const body = emailResetSchema.parse(await readJson(request));

    try {
      await firebase.sendPasswordReset(body.email, body.language);
    } catch (error) {
      if (!(error instanceof FirebaseAuthError && error.failure === 'bad_credentials')) return firebaseFailure(error);
    }
    return ok({ sent: true });
  }, 'auth/email/reset');
}

export const dynamic = 'force-dynamic';
