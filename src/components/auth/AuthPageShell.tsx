import type { ReactNode } from 'react';
import { getTranslations } from 'next-intl/server';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { LocaleSwitcher } from '@/components/layout/LocaleSwitcher';
import { VoiceProvider } from '@/components/providers/VoiceProvider';

/**
 * Chrome for the authentication screens.
 *
 * Wide screens get a split layout: a brand panel on the left (name, promise and
 * three reasons to sign in) and the form on the right. Narrow screens get a
 * compact brand band above the form. The form column is capped at `maxWidth.form`
 * (480px) per BDS §5.2 — forms are never widened on a large screen.
 *
 * The language switcher is present here specifically: a citizen who has landed
 * on the wrong language must be able to change it BEFORE being asked to read
 * instructions and type a PIN.
 *
 * The voice layer is mounted here too, with `authenticated={false}`: sign-in is
 * the one screen where nobody has a session, so it is the one screen where a
 * citizen who cannot type eleven digits has no way in without the microphone.
 * Only the state machine is mounted: no floating microphone and no command sheet.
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
  const ta = await getTranslations('auth');
  const points = ['shellPoint1', 'shellPoint2', 'shellPoint3'] as const;
  const name = admin ? `${tc('appName')} · ${tc('adminName')}` : tc('appName');
  const promise = admin ? tc('umbrellaName') : tc('tagline');

  return (
    <VoiceProvider authenticated={false}>
      <div className="min-h-screen bg-canvas xl:grid xl:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        {/* ------------------------------------------------ brand panel */}
        <aside className="relative hidden overflow-hidden bg-hero text-white xl:flex xl:flex-col xl:justify-between xl:p-12">
          <div aria-hidden="true" className="absolute -end-24 -top-24 h-72 w-72 rounded-full bg-white/10" />
          <div aria-hidden="true" className="absolute -bottom-32 -start-20 h-96 w-96 rounded-full bg-accent-sun/15" />
          <div className="relative flex items-center gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icon.png" alt="" className="h-14 w-14 rounded-lg bg-white object-contain p-1.5 shadow-elev-3" />
            <p className="type-heading-md">{tc('umbrellaName')}</p>
          </div>
          <div className="relative max-w-md">
            <h2 className="type-display-sm">{name}</h2>
            <p className="type-heading-sm mt-3 text-white/90">{promise}</p>
            {admin ? null : (
              <ul className="mt-8 flex flex-col gap-4">
                {points.map((key) => (
                  <li key={key} className="flex items-start gap-3">
                    <CheckCircle2 size={24} className="icon mt-0.5 shrink-0 text-accent-sun" aria-hidden="true" />
                    <span className="type-body-lg text-white/90">{ta(key)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <p className="relative type-label-md text-white/75">{ta('pinSafety')}</p>
        </aside>

        {/* ---------------------------------------------------- form side */}
        <div className="relative flex min-h-screen flex-col">
          {/* Compact brand band, narrow screens only. */}
          <div aria-hidden="true" className="absolute inset-x-0 top-0 h-56 rounded-b-2xl bg-hero xl:hidden" />
          <header className="relative flex h-appbar items-center justify-between gap-3 px-4 pt-safe md:px-6">
            <Link
              href="/"
              className="inline-flex min-h-12 items-center gap-2 rounded-md px-2 type-label-lg text-white hover:bg-white/15 focus-visible:outline-3 focus-visible:outline-white focus-visible:outline-offset-2 xl:text-text-primary xl:hover:bg-ramp-neutral-100 xl:focus-visible:outline-stroke-focus"
            >
              <ArrowLeft size={24} className="icon" aria-hidden="true" />
              {tc('back')}
            </Link>
            <span className="rounded-pill bg-surface shadow-elev-2 xl:border xl:border-stroke-subtle xl:shadow-none">
              <LocaleSwitcher compact />
            </span>
          </header>

          <main id="main" className="relative flex flex-1 flex-col items-center px-4 pb-12 pt-2 xl:justify-center xl:pt-0">
            <div className="mb-5 flex w-full max-w-form items-center gap-4 text-white xl:hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/icon.png" alt="" className="h-14 w-14 shrink-0 rounded-lg bg-white object-contain p-1.5 shadow-elev-3" />
              <div className="min-w-0">
                <p className="type-heading-md">{name}</p>
                <p className="type-body-md text-white/85">{promise}</p>
              </div>
            </div>
            <div className="w-full max-w-form rounded-xl border border-stroke-subtle bg-surface p-6 shadow-elev-4 md:p-8 xl:border-0 xl:bg-transparent xl:p-0 xl:shadow-none">
              {children}
            </div>
          </main>
        </div>
      </div>
    </VoiceProvider>
  );
}
