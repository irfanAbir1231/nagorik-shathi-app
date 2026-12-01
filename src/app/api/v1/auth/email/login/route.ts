import type { NextRequest } from 'next/server';
import { ok, readJson, handle, fail, ERROR_CODES } from '@/lib/http/response';
import { guardRateLimit, clientIp } from '@/lib/http/rate-limit';
import { rethrowUnlessAuth } from '@/lib/http/auth-errors';
import { emailAuthFor, emailUnavailable, firebaseFailure } from '@/lib/http/firebase-errors';
import { mobileTokens, setAuthCookiesUnlessMobile } from '@/lib/http/mobile';
import { emailLoginSchema } from '@/lib/validation/schemas';
import { loginWithEmail } from '@/modules/auth/auth.service';

/** POST /api/v1/auth/email/login — `{ email, password, language }` */
export async function POST(request: NextRequest) {
  return handle(async () => {
    const limited = await guardRateLimit(request, 'auth');
    if (!limited.ok) return limited.response;

    const firebase = emailAuthFor(request);
    if (!firebase) return emailUnavailable();
    const body = emailLoginSchema.parse(await readJson(request));

    let session;
    try {
      session = await firebase.signIn(body.email, body.password);
    } catch (error) {
      return firebaseFailure(error);
    }

    if (!session.emailVerified) {
      // Sent again, since the first may be lost. Firebase limits how often.
      await firebase.sendVerification(session.idToken, body.language).catch(() => undefined);
      return fail(ERROR_CODES.EMAIL_NOT_VERIFIED, 'Open the link we emailed you, then sign in.', { status: 403 });
    }

    try {
      const result = await loginWithEmail({
        email: body.email,
        name: session.name,
        language: body.language,
        userAgent: request.headers.get('user-agent') ?? undefined,
        ip: clientIp(request),
      });
      const response = ok(
        { user: result.user, method: 'email', ...mobileTokens(request, result) },
        { status: result.created ? 201 : 200 },
      );
      setAuthCookiesUnlessMobile(response, request, result);
      return response;
    } catch (error) {
      return rethrowUnlessAuth(error);
    }
  }, 'auth/email/login');
}

export const dynamic = 'force-dynamic';
