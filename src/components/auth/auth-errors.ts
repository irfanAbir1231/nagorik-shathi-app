'use client';

import { useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { ApiError, NetworkError } from '@/lib/api/client';

const KEY_BY_CODE: Record<string, string> = {
  CREDENTIALS_INVALID: 'errCredentials',
  PIN_INVALID: 'errPinInvalid',
  PHONE_NOT_REGISTERED: 'errPhoneNotRegistered',
  ACCOUNT_LOCKED: 'errAccountLocked',
  EMAIL_NOT_VERIFIED: 'errEmailNotVerified',
  EMAIL_EXISTS: 'errEmailExists',
  RATE_LIMITED: 'errRateLimited',
};

/** Branches on the stable error code, so the message is in the reader's language. */
export function useAuthErrorText() {
  const t = useTranslations('auth');
  const te = useTranslations('errors');

  return useCallback(
    (error: unknown): string => {
      if (error instanceof NetworkError) return te('networkBody');
      if (error instanceof ApiError) {
        const key = KEY_BY_CODE[error.code];
        return key ? t(key) : error.message;
      }
      return te('genericBody');
    },
    [t, te],
  );
}
