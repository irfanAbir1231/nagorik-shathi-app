/**
 * `users.phone` is the unique identity column. An account without a phone number
 * stores its identity there instead: `google:<subject id>` or
 * `email:<address>`. Neither can collide with a real number (`normalisePhone`
 * only produces digits), and neither needs a database migration.
 *
 * It is an internal key: pass it through `publicPhone` before showing it. It
 * cannot be edited, unlike the `email` column, so only it may identify an account.
 */
const GOOGLE_PREFIX = 'google:';
const EMAIL_PREFIX = 'email:';

export type SignInMethod = 'phone' | 'google' | 'email';

export function googleIdentity(subject: string): string {
  return `${GOOGLE_PREFIX}${subject}`;
}

export function emailIdentity(email: string): string {
  return `${EMAIL_PREFIX}${email.trim().toLowerCase()}`;
}

export function signInMethod(phone: string): SignInMethod {
  if (phone.startsWith(GOOGLE_PREFIX)) return 'google';
  if (phone.startsWith(EMAIL_PREFIX)) return 'email';
  return 'phone';
}

/** The address of an email account, or null for any other kind. */
export function identityEmail(phone: string): string | null {
  return phone.startsWith(EMAIL_PREFIX) ? phone.slice(EMAIL_PREFIX.length) : null;
}

/** The phone number to send to a client: empty for an account without one. */
export function publicPhone(phone: string): string {
  return signInMethod(phone) === 'phone' ? phone : '';
}
