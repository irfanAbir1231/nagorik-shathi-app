import { getLocale, getTranslations } from 'next-intl/server';
import { Bookmark, Droplet, Languages, ListChecks, Mic, Signal, UserCheck } from 'lucide-react';
import { AppSlider, type AppSlide } from './AppSlider';
import { APP_GRADIENTS } from './content';
import { Phone, PhoneShot } from './Phone';

/**
 * Full-screen slider of the apps: Nagorik Shathi, Blood Donation, Sanket.
 *
 * Nagorik Shathi uses its real screenshots. The other two show a placeholder
 * screen: drop their screenshots into /public/app and swap `Placeholder` for
 * `PhoneShot` below. Store links are not known yet, so those two show
 * "Coming soon".
 */

const FEATURES = [
  { key: 'appFeatureVoice', icon: Mic },
  { key: 'appFeatureEligibility', icon: ListChecks },
  { key: 'appFeatureSave', icon: Bookmark },
  { key: 'appFeatureLanguage', icon: Languages },
  { key: 'appFeatureAccount', icon: UserCheck },
] as const;

function Placeholder({ icon: Icon, label }: { readonly icon: typeof Droplet; readonly label: string }) {
  return (
    <div className="flex aspect-[640/1351] w-full flex-col items-center justify-center gap-3 bg-gradient-to-b from-white/90 to-white/60 px-4 text-center text-ramp-neutral-700">
      <Icon size={44} className="icon" aria-hidden="true" />
      <span className="type-label-md">{label}</span>
    </div>
  );
}

export async function AppShowcase() {
  const t = await getTranslations('landing');
  const bn = (await getLocale()) === 'bn';

  const soon = (
    <span className="inline-flex min-h-12 items-center rounded-pill border-1.5 border-white/70 px-6 type-label-lg text-white">
      {t('appComingSoon')}
    </span>
  );

  const slides: AppSlide[] = [
    {
      id: 'nagorik',
      name: t('appTitle'),
      eyebrow: t('appEyebrow'),
      tagline: '',
      body: t('appBody'),
      gradient: APP_GRADIENTS.nagorik,
      extra: (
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
      ),
      action: (
        // Google's own badge, unaltered. The negative margin offsets the clear space in the artwork.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={bn ? '/app/google-play-bn.png' : '/app/google-play-en.png'}
          alt={bn ? 'Google Play-তে পাওয়া যায়' : 'Get it on Google Play'}
          width={646}
          height={250}
          className="-ms-4 h-auto w-56"
        />
      ),
      stage: (
        <div className="phone-stage">
          <Phone className="phone-back">
            <PhoneShot src="/app/nagorik-shathi-programme.webp" alt={t('appShotProgramme')} />
          </Phone>
          <Phone className="phone-front">
            <PhoneShot src="/app/nagorik-shathi-home.webp" alt={t('appShotHome')} />
          </Phone>
        </div>
      ),
    },
    {
      id: 'blood',
      name: t('appBloodName'),
      eyebrow: t('appComingSoon'),
      tagline: t('appBloodTag'),
      body: t('appBloodBody'),
      gradient: APP_GRADIENTS.blood,
      action: soon,
      stage: (
        <div className="phone-stage">
          <Phone className="phone-solo">
            <Placeholder icon={Droplet} label={t('appScreenshotSoon')} />
          </Phone>
        </div>
      ),
    },
    {
      id: 'sanket',
      name: t('appSanketName'),
      eyebrow: t('appComingSoon'),
      tagline: t('appSanketTag'),
      body: t('appSanketBody'),
      gradient: APP_GRADIENTS.sanket,
      action: soon,
      stage: (
        <div className="phone-stage">
          <Phone className="phone-solo">
            <Placeholder icon={Signal} label={t('appScreenshotSoon')} />
          </Phone>
        </div>
      ),
    },
  ];

  return (
    <AppSlider
      slides={slides}
      labels={{
        region: t('appsTitle'),
        prev: t('appsPrev'),
        next: t('appsNext'),
        pause: t('appsPause'),
        play: t('appsPlay'),
        goTo: slides.map((s) => t('appsGoTo', { name: s.name })),
      }}
    />
  );
}
