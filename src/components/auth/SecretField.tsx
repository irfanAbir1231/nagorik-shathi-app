'use client';

import { useState } from 'react';
import { Eye, EyeOff, KeyRound } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { TextField, type TextFieldProps } from '@/components/primitives/TextField';

/** A PIN or password box with a show/hide button, as in the app. */
export function SecretField(props: Omit<TextFieldProps, 'type' | 'leadingIcon' | 'trailingSlot'>) {
  const t = useTranslations('auth');
  const [visible, setVisible] = useState(false);

  return (
    <TextField
      {...props}
      type={visible ? 'text' : 'password'}
      leadingIcon={<KeyRound size={20} className="icon" />}
      trailingSlot={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? t('hideSecret') : t('showSecret')}
          aria-pressed={visible}
          className="flex h-12 w-12 items-center justify-center rounded-pill text-text-secondary hover:bg-surface-sunken focus-visible:outline-3 focus-visible:outline-stroke-focus focus-visible:outline-offset-2"
        >
          {visible ? <EyeOff size={20} className="icon" aria-hidden="true" /> : <Eye size={20} className="icon" aria-hidden="true" />}
        </button>
      }
    />
  );
}
