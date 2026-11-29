/**
 * Email and password accounts, held by Firebase Authentication and reached over
 * its REST API (Identity Toolkit), so the app needs no Firebase SDK. Firebase
 * stores the password and sends the verification and reset emails.
 */

const BASE = 'https://identitytoolkit.googleapis.com/v1/accounts';

export type FirebaseFailure =
  | 'email_exists'
  | 'bad_credentials'
  | 'weak_password'
  | 'invalid_email'
  | 'too_many_attempts'
  | 'disabled'
  | 'unavailable';

export class FirebaseAuthError extends Error {
  constructor(
    readonly failure: FirebaseFailure,
    detail: string,
  ) {
    super(detail);
    this.name = 'FirebaseAuthError';
  }
}

/** Firebase answers with codes such as `WEAK_PASSWORD : Password should be…`. */
export function classifyFirebaseError(message: string): FirebaseFailure {
  const code = message.split(/[\s:]/)[0];
  switch (code) {
    case 'EMAIL_EXISTS':
      return 'email_exists';
    case 'INVALID_LOGIN_CREDENTIALS':
    case 'INVALID_PASSWORD':
    case 'EMAIL_NOT_FOUND':
      return 'bad_credentials';
    case 'WEAK_PASSWORD':
    case 'PASSWORD_DOES_NOT_MEET_REQUIREMENTS':
      return 'weak_password';
    case 'INVALID_EMAIL':
      return 'invalid_email';
    case 'TOO_MANY_ATTEMPTS_TRY_LATER':
    case 'RESET_PASSWORD_EXCEED_LIMIT':
      return 'too_many_attempts';
    case 'USER_DISABLED':
      return 'disabled';
    default:
      return 'unavailable';
  }
}

export interface FirebaseSession {
  readonly idToken: string;
  readonly emailVerified: boolean;
  readonly name: string;
}

export class FirebaseAuth {
  constructor(
    private readonly apiKey: string,
    private readonly fetchImpl: typeof fetch = fetch,
  ) {}

  private async call<T>(method: string, body: Record<string, unknown>, locale?: string): Promise<T> {
    const response = await this.fetchImpl(`${BASE}:${method}?key=${this.apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        // The language of the email Firebase sends.
        ...(locale ? { 'X-Firebase-Locale': locale } : {}),
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(15_000),
    });
    const data = (await response.json().catch(() => ({}))) as { error?: { message?: string } };
    if (!response.ok) {
      const message = data.error?.message ?? `HTTP ${response.status}`;
      throw new FirebaseAuthError(classifyFirebaseError(message), message);
    }
    return data as T;
  }

  /** Creates the account and sends the verification link. */
  async register(email: string, password: string, name: string, locale: string): Promise<void> {
    const { idToken } = await this.call<{ idToken: string }>('signUp', { email, password, returnSecureToken: true });
    await this.call('update', { idToken, displayName: name });
    await this.sendVerification(idToken, locale);
  }

  async signIn(email: string, password: string): Promise<FirebaseSession> {
    const { idToken } = await this.call<{ idToken: string }>('signInWithPassword', {
      email,
      password,
      returnSecureToken: true,
    });
    const found = await this.call<{ users?: { emailVerified?: boolean; displayName?: string }[] }>('lookup', {
      idToken,
    });
    const user = found.users?.[0];
    return { idToken, emailVerified: user?.emailVerified === true, name: user?.displayName?.trim() ?? '' };
  }

  async sendVerification(idToken: string, locale: string): Promise<void> {
    await this.call('sendOobCode', { requestType: 'VERIFY_EMAIL', idToken }, locale);
  }

  async sendPasswordReset(email: string, locale: string): Promise<void> {
    await this.call('sendOobCode', { requestType: 'PASSWORD_RESET', email }, locale);
  }

  async deleteUser(idToken: string): Promise<void> {
    await this.call('delete', { idToken });
  }
}
