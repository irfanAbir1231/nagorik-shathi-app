'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Mail, Phone, ShieldCheck } from 'lucide-react';
import { useRouter, Link } from '@/i18n/navigation';
import { api } from '@/lib/api/client';
import { TextField } from '@/components/primitives/TextField';
import { Button } from '@/components/primitives/Button';
import { Banner } from '@/components/primitives/Banner';
import { DictateDigits } from '@/components/voice/DictateDigits';
import { safeNextPath } from '@/lib/routing/next-path';
import { normalisePhone } from '@/lib/format/numerals';
import { isValidEmail, looksLikeEmail, MIN_PASSWORD_LENGTH } from '@/lib/auth/email';
import type { AppLocale } from '@/i18n/routing';
import { SecretField } from './SecretField';
import { GoogleButton } from './GoogleButton';
import { useAuthErrorText } from './auth-errors';

/**
 * Sign-in, matching the Android app: "Continue with Google", or one box that
 * takes a mobile number or an email address, then a PIN or password.
 */
export function SignInForm({
  nextPath,
  googleClientId,
  emailEnabled,
  otpFlows,
  variant = 'citizen',
}: {
  readonly nextPath?: string;
  readonly googleClientId: string | null;
  readonly emailEnabled: boolean;
  readonly otpFlows: boolean;
  /** `admin` is the staff screen: no sign-up, no code sign-in, lands on /admin. */
  readonly variant?: 'citizen' | 'admin';
}) {
  const admin = variant === 'admin';
  const t = useTranslations('auth');
  const tv = useTranslations('voice');
  const locale = useLocale() as AppLocale;
  const router = useRouter();
  const errorText = useAuthErrorText();

  const [identifier, setIdentifier] = useState('');
  const [secret, setSecret] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ identifier?: string; secret?: string }>({});

  const isEmail = emailEnabled && looksLikeEmail(identifier);
  // Sanitised: this is where the browser goes the moment sign-in succeeds.
  const destination = safeNextPath(nextPath, admin ? '/admin' : '/dashboard') as '/dashboard';

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    setNotice(null);
    setFieldErrors({});
    try {
      await action();
    } catch (caught) {
      setError(errorText(caught));
    } finally {
      setBusy(false);
    }
  };

  const signIn = () => {
    const problems: typeof fieldErrors = {};
    if (isEmail) {
      if (!isValidEmail(identifier)) problems.identifier = t('errEmail');
      if (secret.length < MIN_PASSWORD_LENGTH) problems.secret = t('errPassword');
    } else {
      if (!normalisePhone(identifier)) problems.identifier = emailEnabled ? t('errPhoneOrEmail') : t('phoneHelp');
      if (!/^\d{4,6}$/.test(secret)) problems.secret = t('errPin');
    }
    if (problems.identifier || problems.secret) {
      setFieldErrors(problems);
      return;
    }
    void run(async () => {
      if (isEmail) {
        await api.post(
          '/auth/email/login',
          { email: identifier.trim(), password: secret, language: locale },
          { retryOnUnauthenticated: false },
        );
      } else {
        await api.post('/auth/login', { phone: identifier, pin: secret }, { retryOnUnauthenticated: false });
      }
      router.replace(destination);
    });
  };

  const resetPassword = () => {
    const email = identifier.trim();
    if (!isValidEmail(email)) {
      setFieldErrors({ identifier: t('errEmail') });
      return;
    }
    void run(async () => {
      await api.post('/auth/email/reset', { email, language: locale }, { retryOnUnauthenticated: false });
      setNotice(t('resetEmailSent', { email }));
    });
  };

  const withGoogle = (idToken: string) => {
    void run(async () => {
      await api.post('/auth/google', { idToken, language: locale }, { retryOnUnauthenticated: false });
      router.replace(destination);
    });
  };

  return (
    <div className="mx-auto flex w-full max-w-form flex-col gap-5">
      <div>
        <h1 className="type-heading-lg text-text-primary">{admin ? t('adminSignInTitle') : t('welcomeBack')}</h1>
        <p className="type-body-md mt-1 text-text-secondary">
          {admin ? t('adminSignInBody') : emailEnabled ? t('signInEither') : t('signInPhoneOnly')}
        </p>
      </div>

      {googleClientId ? (
        <>
          <div className="flex flex-col gap-2">
            <GoogleButton clientId={googleClientId} locale={locale} onToken={withGoogle} unavailableText={t('errGoogle')} />
            <p className="type-caption text-center text-text-secondary">{t('googleNewHint')}</p>
          </div>
          <div className="flex items-center gap-3" role="separator">
            <span className="h-px flex-1 bg-ramp-neutral-200" />
            <span className="type-caption text-text-secondary">{t('orDivider')}</span>
            <span className="h-px flex-1 bg-ramp-neutral-200" />
          </div>
        </>
      ) : null}

      <form
        noValidate
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          signIn();
        }}
      >
        <TextField
          label={emailEnabled ? t('phoneOrEmailLabel') : t('phoneLabel')}
          type="text"
          inputMode={emailEnabled ? 'email' : 'tel'}
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          normaliseDigits
          value={identifier}
          onChange={(event) => {
            const next = event.target.value;
            // A PIN typed for a number must not be submitted as a password.
            if (emailEnabled && looksLikeEmail(next) !== isEmail) setSecret('');
            setIdentifier(next);
            setFieldErrors({});
          }}
          {...(fieldErrors.identifier ? { error: fieldErrors.identifier } : {})}
          leadingIcon={isEmail ? <Mail size={20} className="icon" /> : <Phone size={20} className="icon" />}
          maxLength={254}
          maxLengthCounterFrom={1}
        />

        {!isEmail ? (
          <div className="-mt-3">
            <DictateDigits
              digits={11}
              label={tv('speakPhone')}
              onDigits={(value) => {
                setIdentifier(value);
                setFieldErrors({});
              }}
            />
          </div>
        ) : null}

        <SecretField
          key={isEmail ? 'password' : 'pin'}
          label={isEmail ? t('passwordLabel') : emailEnabled ? t('pinOrPasswordLabel') : t('pinShortLabel')}
          inputMode={isEmail ? 'text' : 'numeric'}
          autoComplete="current-password"
          normaliseDigits={!isEmail}
          value={secret}
          onChange={(event) => {
            const next = event.target.value;
            setSecret(isEmail ? next : next.replace(/\D/g, '').slice(0, 6));
            setFieldErrors({});
          }}
          {...(fieldErrors.secret ? { error: fieldErrors.secret } : {})}
        />

        <div className="-mt-4 flex justify-end">
          {isEmail ? (
            <button
              type="button"
              onClick={resetPassword}
              disabled={busy}
              className="type-label-md min-h-12 text-text-link underline focus-visible:outline-3 focus-visible:outline-stroke-focus focus-visible:outline-offset-2"
            >
              {t('forgotPassword')}
            </button>
          ) : (
            // Also where an administrator-issued reset code is entered.
            <Link
              href="/forgot-pin"
              className="type-label-md inline-flex min-h-12 items-center text-text-link underline focus-visible:outline-3 focus-visible:outline-stroke-focus focus-visible:outline-offset-2"
            >
              {t('forgotPin')}
            </Link>
          )}
        </div>

        {error ? (
          <Banner tone="error" statusWord={locale === 'bn' ? 'সমস্যা' : 'Problem'} live>
            {error}
          </Banner>
        ) : null}
        {notice ? (
          <Banner tone="info" statusWord={t('checkEmailTitle')} live>
            {notice}
          </Banner>
        ) : null}

        <Button type="submit" size="xl" loading={busy} loadingLabel={t('signingIn')}>
          {t('signInButton')}
        </Button>

        {otpFlows && !admin ? (
          <Link
            href={{ pathname: '/login', query: { method: 'code' } }}
            className="type-label-md inline-flex min-h-12 items-center justify-center text-text-link underline"
          >
            {t('signInWithCode')}
          </Link>
        ) : null}
      </form>

      {!admin && (emailEnabled || otpFlows) ? (
        <p className="type-body-md text-center text-text-secondary">
          {t('newHere')}{' '}
          <Link href="/register" className="text-text-link underline">
            {t('createAccountLink')}
          </Link>
        </p>
      ) : null}

      <p className="type-caption flex items-center justify-center gap-2 text-center text-text-secondary">
        <ShieldCheck size={16} className="icon shrink-0" aria-hidden="true" />
        {t('pinSafety')}
      </p>
    </div>
  );
}
