import type { ReactNode } from 'react';
import { getLocale, getTranslations } from 'next-intl/server';
import { ArrowRight, Baby, Bookmark, CheckCircle2, Droplet, Landmark, Languages, ListChecks, Mic, UserCheck } from 'lucide-react';
import { revealDelay } from '@/components/motion/reveal';
import { Link } from '@/i18n/navigation';
import { Heading } from './OrgSections';
import { APP_GRADIENTS, type AppSlideId } from './content';
import { Phone, PhoneLand, PhoneShot } from './Phone';

/**
 * "Our work", told as how the platform grew: each app answers a need we noticed.
 * Shebar Janala is the government-technology platform; Nagorik Shathi, Rokto AI
 * and Sanket are the tools it built, and pharmacies are how the tools reach
 * families. Replaces the old auto-advancing app slider.
 */

const RING = 'focus-visible:outline-3 focus-visible:outline-stroke-focus focus-visible:outline-offset-2';

const FEATURES = [
  { key: 'appFeatureVoice', icon: Mic },
  { key: 'appFeatureEligibility', icon: ListChecks },
  { key: 'appFeatureSave', icon: Bookmark },
  { key: 'appFeatureLanguage', icon: Languages },
  { key: 'appFeatureAccount', icon: UserCheck },
] as const;

/** The six guided play activities in a Sanket session (product names, shown as written in the app). */
const SANKET_ACTIVITIES = ['Social Story', 'Name Response', 'Follow My Look', 'Bubble Trail', 'Copy Me', 'Switch It'] as const;

/** One colour per chapter: the app's own colour, used for the marker and the quote rule. */
const CHAPTER_COLOUR: Record<AppSlideId, string> = {
  nagorik: '#214A75',
  blood: '#A6263E',
  sanket: '#246A50',
};

interface Chapter {
  readonly id: AppSlideId;
  readonly tag: string;
  readonly need: string;
  readonly name: string;
  readonly tagline: string;
  readonly body: string;
  readonly extra?: ReactNode;
  readonly action?: ReactNode;
  readonly stage: ReactNode;
}

export async function PlatformStory() {
  const t = await getTranslations('landing');
  const tc = await getTranslations('common');
  const bn = (await getLocale()) === 'bn';

  const chapters: Chapter[] = [
    {
      id: 'nagorik',
      tag: t('ch1Tag'),
      need: t('ch1Need'),
      name: tc('appName'),
      tagline: tc('tagline'),
      body: t('appBody'),
      extra: (
        <ul className="mt-4 grid gap-x-4 gap-y-2.5 xl:grid-cols-2">
          {FEATURES.map(({ key, icon: Icon }) => (
            <li key={key} className="flex items-center gap-3">
              <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-pill bg-surface-brand-subtle text-text-brand">
                <Icon size={20} className="icon" />
              </span>
              <span className="type-body-md leading-snug text-text-primary">{t(key)}</span>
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
          loading="lazy"
          className="-ms-4 h-auto w-44"
        />
      ),
      stage: (
        <div className="phone-stage">
          <Phone key="back" className="phone-back">
            <PhoneShot src="/app/nagorik-shathi-programme.webp" alt={t('appShotProgramme')} />
          </Phone>
          <Phone key="front" className="phone-front">
            <PhoneShot src="/app/nagorik-shathi-home.webp" alt={t('appShotHome')} />
          </Phone>
        </div>
      ),
    },
    {
      id: 'blood',
      tag: t('ch2Tag'),
      need: t('ch2Need'),
      name: t('appBloodName'),
      tagline: t('appBloodTag'),
      body: t('appBloodBody'),
      extra: (
        <ul className="mt-3 flex flex-wrap gap-2">
          {(['roktoChipDonate', 'roktoChipRequest', 'roktoChipVoice'] as const).map((key) => (
            <li key={key} className="rounded-pill bg-surface-sunken px-3 py-1 type-label-md text-text-primary">
              {t(key)}
            </li>
          ))}
        </ul>
      ),
      stage: (
        <div className="phone-stage phone-trio">
          <Phone key="left" className="phone-left">
            <PhoneShot src="/app/rokto-donor.webp" alt={t('appShotRoktoDonor')} width={485} height={1017} />
          </Phone>
          <Phone key="right" className="phone-right">
            <PhoneShot src="/app/rokto-requester.webp" alt={t('appShotRoktoRequester')} width={738} height={1548} />
          </Phone>
          <Phone key="center" className="phone-center">
            <PhoneShot src="/app/rokto-voice.webp" alt={t('appShotRoktoVoice')} width={738} height={1548} />
          </Phone>
        </div>
      ),
    },
    {
      id: 'sanket',
      tag: t('ch3Tag'),
      need: t('ch3Need'),
      name: t('appSanketName'),
      tagline: t('appSanketTag'),
      body: t('appSanketBody'),
      extra: (
        <>
          <ul className="mt-3 flex flex-wrap gap-2">
            {SANKET_ACTIVITIES.map((activity) => (
              <li key={activity} className="rounded-pill bg-surface-sunken px-3 py-1 type-label-md text-text-primary">
                {activity}
              </li>
            ))}
          </ul>
          <p className="type-caption mt-2 text-text-secondary">{t('appSanketFacts')}</p>
          {/* The disclaimer stays next to the description, not in small print elsewhere. */}
          <p className="type-body-md mt-2 rounded-lg border border-stroke bg-surface-sunken px-4 py-2 text-text-primary">
            {t('appSanketNote')}
          </p>
        </>
      ),
      stage: (
        <div className="phone-stage">
          <Phone key="back" className="phone-back">
            <PhoneShot src="/app/sanket-details.webp" alt={t('appShotSanketDetails')} width={738} height={1548} />
          </Phone>
          <Phone key="front" className="phone-front">
            <PhoneShot src="/app/sanket-home.webp" alt={t('appShotSanketHome')} width={738} height={1548} />
          </Phone>
          <PhoneLand key="land">
            <PhoneShot src="/app/sanket-activity.webp" alt={t('appShotSanketActivity')} width={1200} height={579} />
          </PhoneLand>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key="mascot"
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

  const counter = [
    { icon: Droplet, name: t('appBloodName'), line: t('appBloodTag') },
    { icon: Baby, name: t('appSanketName'), line: t('appSanketTag') },
    { icon: Landmark, name: tc('appName'), line: tc('tagline') },
  ] as const;

  return (
    <section id="work" aria-labelledby="work-title" className="scroll-mt-20 bg-canvas px-4 py-14 md:px-5 lg:py-20">
      <div className="mx-auto max-w-content">
        <Heading id="work-title" eyebrow={t('workEyebrow')} title={t('storyTitle')} />
        <p style={revealDelay(1)} className="reveal type-body-lg mx-auto mt-4 max-w-text text-center text-text-secondary">{t('storyIntro')}</p>

        {/* ------------------------------------------------------ chapters */}
        <ol className="story-stack mt-12 flex flex-col gap-12 lg:gap-16">
          {chapters.map((chapter, index) => {
            const colour = CHAPTER_COLOUR[chapter.id];
            const flipped = index % 2 === 1;
            return (
              <li key={chapter.id} className="story-step grid gap-4 bg-canvas lg:grid-cols-[3rem_minmax(0,1fr)] lg:gap-x-8">
                <div className="relative hidden lg:flex lg:flex-col lg:items-center">
                  <span
                    aria-hidden="true"
                    style={{ backgroundColor: colour }}
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-pill type-heading-sm text-white"
                  >
                    {index + 1}
                  </span>
                  {index < chapters.length - 1 ? (
                    <span aria-hidden="true" className="hidden w-px flex-1 bg-stroke lg:block" />
                  ) : null}
                  <p className="sr-only">{t('chapterLabel', { n: index + 1 })}</p>
                </div>

                <article
                  aria-labelledby={`chapter-${chapter.id}`}
                  className="story-card grid overflow-hidden rounded-xl border border-stroke-subtle bg-surface lg:grid-cols-2"
                >
                  <div className={`flex min-w-0 flex-col justify-center p-6 md:p-8 xl:p-7 ${flipped ? 'lg:order-2' : ''}`}>
                    <p style={{ color: colour }} className="type-label-lg">
                      {t('chapterLabel', { n: index + 1 })} · {chapter.tag}
                    </p>

                    <p className="type-label-md mt-4 text-text-secondary">{t('needLabel')}</p>
                    <p style={{ borderColor: colour }} className="type-body-lg mt-1 border-s-4 ps-4 text-text-primary">
                      {chapter.need}
                    </p>

                    <p className="type-label-md mt-5 text-text-secondary">{t('builtLabel')}</p>
                    <h3 id={`chapter-${chapter.id}`} className="type-heading-lg mt-1 text-text-primary">
                      {chapter.name}
                    </h3>
                    <p className="type-label-lg mt-1 text-text-secondary">{chapter.tagline}</p>
                    <p className="type-body-md mt-2 text-text-primary">{chapter.body}</p>
                    {chapter.extra}
                    {chapter.action ? <div className="mt-4">{chapter.action}</div> : null}
                  </div>

                  <div
                    style={{ backgroundImage: APP_GRADIENTS[chapter.id] }}
                    className={`flex min-w-0 items-center justify-center overflow-hidden px-4 py-8 ${flipped ? 'lg:order-1' : chapter.id === 'sanket' ? 'lg:pe-24' : 'lg:pe-14'}`}
                  >
                    {chapter.stage}
                  </div>
                </article>
              </li>
            );
          })}
        </ol>

        {/* --------------------------------------------------- pharmacies */}
        <section
          id="pharmacies"
          aria-labelledby="pharmacy-title"
          className="reveal reveal-scale mt-16 grid gap-8 overflow-hidden rounded-xl bg-surface-brand p-6 text-white md:p-10 lg:mt-24 lg:grid-cols-2 lg:items-center lg:gap-12"
        >
          <div>
            <p className="inline-flex rounded-pill bg-white/15 px-4 py-1.5 type-label-md text-accent-sun">{t('pharmEyebrow')}</p>
            <h2 id="pharmacy-title" className="type-display-sm mt-4">{t('pharmTitle')}</h2>
            <p className="type-body-lg mt-4 max-w-text text-white/90">{t('pharmBody')}</p>
            <Link
              href="/contact"
              className={`mt-8 inline-flex min-h-14 items-center gap-2 rounded-pill bg-accent-sun px-7 type-label-lg text-ramp-neutral-900 hover:bg-accent-lime ${RING}`}
            >
              {t('pharmCta')}
              <ArrowRight size={22} className="icon rtl:rotate-180" aria-hidden="true" />
            </Link>
          </div>

          <ul className="flex flex-col gap-3">
            {counter.map(({ icon: Icon, name, line }) => (
              <li key={name} className="flex items-center gap-4 rounded-lg bg-white/10 p-4">
                <span aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-pill bg-accent-sun text-ramp-neutral-900">
                  <Icon size={24} className="icon" />
                </span>
                <span className="min-w-0">
                  <span className="type-heading-sm block">{name}</span>
                  <span className="type-body-md block text-white/85">{line}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>

        {/* ----------------------------------------------- shared principles */}
        <ul className="mt-10 grid gap-3 md:grid-cols-3">
          {(['aboutB1', 'aboutB2', 'aboutB3'] as const).map((key, i) => (
            <li key={key} style={revealDelay(i)} className="reveal flex items-start gap-3 rounded-lg border border-stroke-subtle bg-surface p-4">
              <CheckCircle2 size={24} className="icon mt-0.5 shrink-0 text-ramp-success-600" aria-hidden="true" />
              <span className="type-body-lg text-text-primary">{t(key)}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
