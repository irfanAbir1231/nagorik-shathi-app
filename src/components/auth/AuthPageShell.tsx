import type { ReactNode } from 'react';
import { getTranslations } from 'next-intl/server';
import { ArrowLeft } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { LocaleSwitcher } from '@/components/layout/LocaleSwitcher';
import { VoiceProvider } from '@/components/providers/VoiceProvider';

/**
 * Chrome for the authentication screens.
 *
 * Single-column, capped at `maxWidth.form` (480px) per BDS §5.2 — forms are
 * never widened on a large screen, because re-learning a wider layout costs more
 * than the whitespace saves.
 *
 * The language switcher is present here specifically: a citizen who has landed
 * on the wrong language must be able to change it BEFORE being asked to read
 * instructions and type a PIN.
 *
 * The voice layer is mounted here too, with `authenticated={false}`. Sign-in is
 * the one screen where nobody has a session, so it is the one screen where a
 * citizen who cannot type eleven digits has no way in — the microphone has to
 * work here or accessible authentication is a claim rather than a feature. What
 * is mounted is only the state machine: no floating microphone and no command
 * sheet, because there are no commands to run on a login form. The one control
 * that uses it is the dictation button beside the number and code fields.
 */
export async function AuthPageShell({
  children,
  admin = false,
}: {
  readonly children: ReactNode;
  /** Staff sign-in: shows "Administration" under the app name instead of the tagline. */
  readonly admin?: boolean;
}) {
  const tc = await getTranslations('common');

  return (
    <VoiceProvider authenticated={false}>
      <div className="relative flex min-h-screen flex-col bg-canvas">
        {/* The app's curved gradient band behind the top of the sign-in card. */}
        <div aria-hidden="true" className="bg-hero absolute inset-x-0 top-0 h-80 rounded-b-2xl" />
        <header className="relative flex h-appbar items-center justify-between gap-3 px-4 pt-safe">
          <Link
            href="/"
            className="inline-flex min-h-12 items-center gap-2 rounded-md px-2 type-label-lg text-white hover:bg-white/15 focus-visible:outline-3 focus-visible:outline-white focus-visible:outline-offset-2"
          >
            <ArrowLeft size={24} className="icon" aria-hidden="true" />
            {tc('back')}
          </Link>
          <span className="rounded-pill bg-surface shadow-elev-2">
            <LocaleSwitcher compact />
          </span>
        </header>

        <main id="main" className="relative flex flex-1 flex-col items-center px-4 pb-16 pt-2">
          {/* The app's mark, name and promise above the card. */}
          <div className="mb-5 flex w-full max-w-form items-center gap-4 text-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icon.png" alt="" className="h-16 w-16 shrink-0 rounded-lg bg-white object-contain p-1.5 shadow-elev-3" />
            <div className="min-w-0">
              <p className="type-heading-md">{admin ? `${tc('appName')} · ${tc('adminName')}` : tc('appName')}</p>
              <p className="type-body-md text-ramp-green-100">{admin ? tc('umbrellaName') : tc('tagline')}</p>
            </div>
          </div>
          <div className="flex w-full max-w-form justify-center rounded-xl border border-stroke-subtle bg-surface p-5 shadow-elev-4 md:p-7">
            {children}
          </div>
        </main>
      </div>
    </VoiceProvider>
  );
}
