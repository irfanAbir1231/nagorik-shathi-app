'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Mail, MailCheck, User } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { api } from '@/lib/api/client';
import { TextField } from '@/components/primitives/TextField';
import { Button } from '@/components/primitives/Button';
import { Banner } from '@/components/primitives/Banner';
import { CheckboxRow } from '@/components/primitives/Choice';
import { isValidEmail, MIN_PASSWORD_LENGTH } from '@/lib/auth/email';
import type { AppLocale } from '@/i18n/routing';
import { SecretField } from './SecretField';
import { useAuthErrorText } from './auth-errors';

type Fields = Partial<Record<'name' | 'email' | 'password' | 'again', string>>;

/** Create an account with an email address, then "check your email", as in the app. */
export function EmailRegisterForm() {
  const t = useTranslations('auth');
  const locale = useLocale() as AppLocale;
  const errorText = useAuthErrorText();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [again, setAgain] = useState('');
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Fields>({});

  const submit = async () => {
    const problems: Fields = {};
    if (name.trim().length < 2) problems.name = t('errName');
    if (!isValidEmail(email)) problems.email = t('errEmail');
    if (password.length < MIN_PASSWORD_LENGTH) problems.password = t('errPassword');
    if (again !== password) problems.again = t('errPasswordMismatch');
    setFieldErrors(problems);
    if (Object.keys(problems).length > 0) return;

    setBusy(true);
    setError(null);
    try {
      await api.post(
        '/auth/email/register',
        { email: email.trim(), password, name: name.trim(), language: locale },
        { retryOnUnauthenticated: false },
      );
      setSentTo(email.trim());
    } catch (caught) {
      setError(errorText(caught));
    } finally {
      setBusy(false);
    }
  };

  if (sentTo) {
    return (
      <div className="mx-auto flex w-full max-w-form flex-col gap-4">
        <MailCheck size={48} className="icon text-text-brand" aria-hidden="true" />
        <h1 className="type-heading-lg text-text-primary">{t('checkEmailTitle')}</h1>
        <p className="type-body-lg text-text-secondary" role="status">
          {t('checkEmailBody', { email: sentTo })}
        </p>
        <Link
          href="/login"
          className="inline-flex min-h-14 items-center justify-center rounded-md bg-ramp-green-600 px-6 type-label-lg text-text-on-brand hover:bg-ramp-green-700"
        >
          {t('backToSignIn')}
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-form flex-col gap-5">
      <div>
        <h1 className="type-heading-lg text-text-primary">{t('registerTitle')}</h1>
        <p className="type-body-md mt-1 text-text-secondary">{t('emailRegisterSubtitle')}</p>
      </div>

      <form
        noValidate
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          void submit();
        }}
      >
        <TextField
          label={t('nameLabel')}
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          leadingIcon={<User size={20} className="icon" />}
          {...(fieldErrors.name ? { error: fieldErrors.name } : {})}
          maxLength={120}
        />
        <TextField
          label={t('emailLabel')}
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          leadingIcon={<Mail size={20} className="icon" />}
          {...(fieldErrors.email ? { error: fieldErrors.email } : {})}
        />
        <SecretField
          label={t('passwordLabel')}
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          {...(fieldErrors.password ? { error: fieldErrors.password } : {})}
        />
        <SecretField
          label={t('confirmPasswordLabel')}
          autoComplete="new-password"
          value={again}
          onChange={(e) => setAgain(e.target.value)}
          {...(fieldErrors.again ? { error: fieldErrors.again } : {})}
        />
        <CheckboxRow checked={consent} onChange={setConsent} label={t('consentLabel')} />

        {error ? (
          <Banner tone="error" statusWord={locale === 'bn' ? 'সমস্যা' : 'Problem'} live>
            {error}
          </Banner>
        ) : null}

        <Button
          type="submit"
          size="xl"
          loading={busy}
          loadingLabel={t('creatingAccount')}
          disabled={!consent}
          disabledReason={t('consentLabel')}
        >
          {t('finishRegister')}
        </Button>
      </form>

      <p className="type-body-md text-center text-text-secondary">
        {t('haveAccount')}{' '}
        <Link href="/login" className="text-text-link underline">
          {t('signInButton')}
        </Link>
      </p>
    </div>
  );
}
