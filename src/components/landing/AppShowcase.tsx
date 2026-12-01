import { getLocale, getTranslations } from 'next-intl/server';
import { Bookmark, Languages, ListChecks, Mic, Smartphone, UserCheck } from 'lucide-react';

/**
 * The Android app, shown on two 3D-styled phones (CSS only; see `.phone-3d` in
 * globals.css). The screenshots show sample data from a demo account.
 */

const FEATURES = [
  { key: 'appFeatureVoice', icon: Mic },
  { key: 'appFeatureEligibility', icon: ListChecks },
  { key: 'appFeatureSave', icon: Bookmark },
  { key: 'appFeatureLanguage', icon: Languages },
  { key: 'appFeatureAccount', icon: UserCheck },
] as const;

function Phone({ src, alt, className }: { readonly src: string; readonly alt: string; readonly className: string }) {
  return (
    <div className={`phone-3d ${className}`}>
      <div className="phone-screen">
        <div className="phone-statusbar" aria-hidden="true" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} width={640} height={1351} loading="lazy" decoding="async" />
      </div>
    </div>
  );
}

export async function AppShowcase() {
  const t = await getTranslations('landing');
  const bn = (await getLocale()) === 'bn';

  return (
    <section aria-labelledby="app-showcase-title" className="overflow-hidden px-4 py-12 md:px-5 lg:py-16">
      <div className="bg-hero mx-auto grid max-w-content items-center gap-10 overflow-hidden rounded-2xl px-6 py-10 shadow-elev-4 md:px-10 lg:grid-cols-2 lg:py-14">
        <div className="min-w-0">
          <p className="inline-flex items-center gap-2 rounded-pill bg-white/15 px-4 py-1.5 type-label-md text-accent-sun">
            <Smartphone size={18} className="icon" aria-hidden="true" />
            {t('appEyebrow')}
          </p>
          <h2 id="app-showcase-title" className="type-display-sm mt-4 text-white lg:type-display-lg">
            {t('appTitle')}
          </h2>
          <p className="type-body-lg mt-3 max-w-text text-ramp-green-100">{t('appBody')}</p>

          <ul className="mt-6 flex flex-col gap-3">
            {FEATURES.map(({ key, icon: Icon }) => (
              <li key={key} className="flex items-center gap-3">
                <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-pill bg-white/15 text-accent-sun">
                  <Icon size={22} className="icon" />
                </span>
                <span className="type-body-lg text-white">{t(key)}</span>
              </li>
            ))}
          </ul>

          {/* Google's own "Get it on Google Play" badge, unaltered. The negative
              margin offsets the clear space built into the artwork. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={bn ? '/app/google-play-bn.png' : '/app/google-play-en.png'}
            alt={bn ? 'Google Play-তে পাওয়া যায়' : 'Get it on Google Play'}
            width={646}
            height={250}
            className="-ms-4 mt-4 h-auto w-56"
          />
        </div>

        <div className="phone-stage">
          <Phone src="/app/nagorik-shathi-programme.webp" alt={t('appShotProgramme')} className="phone-back" />
          <Phone src="/app/nagorik-shathi-home.webp" alt={t('appShotHome')} className="phone-front" />
        </div>
      </div>
    </section>
  );
}
