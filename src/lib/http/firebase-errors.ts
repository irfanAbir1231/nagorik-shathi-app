import type { NextResponse } from 'next/server';
import { fail, ERROR_CODES, type ErrorCode } from './response';
import { isMobileClient } from './mobile';
import { env } from '@/lib/config/env';
import { FirebaseAuth, FirebaseAuthError, type FirebaseFailure } from '@/modules/auth/firebase';

const RESPONSES: Record<FirebaseFailure, [ErrorCode, number, string]> = {
  email_exists: [ERROR_CODES.EMAIL_EXISTS, 409, 'This email already has an account. Sign in instead.'],
  bad_credentials: [ERROR_CODES.CREDENTIALS_INVALID, 401, 'The email or password is not correct.'],
  weak_password: [ERROR_CODES.VALIDATION_FAILED, 422, 'Choose a longer password of at least 6 characters.'],
  invalid_email: [ERROR_CODES.VALIDATION_FAILED, 422, 'That email address does not look right.'],
  too_many_attempts: [ERROR_CODES.RATE_LIMITED, 429, 'Too many attempts. Please wait a while and try again.'],
  disabled: [ERROR_CODES.FORBIDDEN, 403, 'This account is not active. Contact support.'],
  unavailable: [ERROR_CODES.INTERNAL, 502, 'Email sign-in is not working just now. Please try again.'],
};

/** Maps a Firebase failure onto the HTTP envelope; anything else is rethrown. */
export function firebaseFailure(error: unknown): NextResponse {
  if (!(error instanceof FirebaseAuthError)) throw error;
  if (error.failure === 'unavailable') console.error('Firebase Authentication:', error.message);
  const [code, status, message] = RESPONSES[error.failure];
  return fail(code, message, { status });
}

/**
 * The email routes serve the app only: setting browser cookies from a posted
 * password would need CSRF protection that they do not have.
 */
export function emailAuthFor(request: Request): FirebaseAuth | null {
  return isMobileClient(request) && env.FIREBASE_API_KEY ? new FirebaseAuth(env.FIREBASE_API_KEY) : null;
}

export const emailUnavailable = () =>
  fail(ERROR_CODES.FORBIDDEN, 'Email sign-in is not available.', { status: 403 });
