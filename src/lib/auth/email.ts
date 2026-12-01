/** The same checks as the Android app (`features/auth/domain/email.dart`). */

/** Firebase's minimum. */
export const MIN_PASSWORD_LENGTH = 6;

/** Something typed in the sign-in box is an email address as soon as it has an `@`. */
export const looksLikeEmail = (value: string): boolean => value.includes('@');

/** A loose check: the server and the confirmation link do the real one. */
export const isValidEmail = (value: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
