import { getLocale, getTranslations } from 'next-intl/server';
import { Bookmark, Languages, ListChecks, Mic, UserCheck } from 'lucide-react';
import { AppSlider, type AppSlide } from './AppSlider';
import { APP_GRADIENTS } from './content';
import { Phone, PhoneLand, PhoneShot } from './Phone';

/**
 * Full-screen slider of the apps, advancing by itself: Nagorik Shathi, Rokto AI
 * (blood donation) and Sanket, each shown on real screenshots. Store links are not
 * known, so the availability pill says "Coming soon".
 */

const FEATURES = [
  { key: 'appFeatureVoice', icon: Mic },
  { key: 'appFeatureEligibility', icon: ListChecks },
  { key: 'appFeatureSave', icon: Bookmark },
  { key: 'appFeatureLanguage', icon: Languages },
  { key: 'appFeatureAccount', icon: UserCheck },
] as const;

/** The six guided play activities in a Sanket session (product names, shown as written in the app). */
const SANKET_ACTIVITIES = ['Social Story', 'Name Response', 'Follow My Look', 'Bubble Trail', 'Copy Me', 'Switch It'] as const;

export async function AppShowcase() {
  const t = await getTranslations('landing');
  const bn = (await getLocale()) === 'bn';

  // A function, not one shared element: each slide gets its own copy.
  const soon = () => (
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
      eyebrow: t('appBloodEyebrow'),
      tagline: t('appBloodTag'),
      body: t('appBloodBody'),
      gradient: APP_GRADIENTS.blood,
      action: soon(),
      stage: (
        <div className="phone-stage phone-trio">
          <Phone className="phone-left">
            <PhoneShot src="/app/rokto-donor.webp" alt={t('appShotRoktoDonor')} width={485} height={1017} />
          </Phone>
          <Phone className="phone-right">
            <PhoneShot src="/app/rokto-requester.webp" alt={t('appShotRoktoRequester')} width={738} height={1548} />
          </Phone>
          <Phone className="phone-center">
            <PhoneShot src="/app/rokto-voice.webp" alt={t('appShotRoktoVoice')} width={738} height={1548} />
          </Phone>
        </div>
      ),
    },
    {
      id: 'sanket',
      name: t('appSanketName'),
      eyebrow: t('appSanketEyebrow'),
      tagline: t('appSanketTag'),
      body: t('appSanketBody'),
      gradient: APP_GRADIENTS.sanket,
      chips: SANKET_ACTIVITIES,
      facts: t('appSanketFacts'),
      note: t('appSanketNote'),
      action: soon(),
      stage: (
        <div className="phone-stage">
          <Phone className="phone-back">
            <PhoneShot src="/app/sanket-details.webp" alt={t('appShotSanketDetails')} width={738} height={1548} />
          </Phone>
          <Phone className="phone-front">
            <PhoneShot src="/app/sanket-home.webp" alt={t('appShotSanketHome')} width={738} height={1548} />
          </Phone>
          <PhoneLand>
            <PhoneShot src="/app/sanket-activity.webp" alt={t('appShotSanketActivity')} width={1200} height={579} />
          </PhoneLand>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/app/sanket-mascot.webp"
            alt={t('appSanketMascot')}
            width={900}
            height={874}
            loading="lazy"
            decoding="async"
            className="pointer-events-none absolute -top-2 end-0 z-[5] h-auto w-24 drop-shadow-[0_10px_14px_rgb(0_0_0/0.35)] xl:w-36"
          />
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
