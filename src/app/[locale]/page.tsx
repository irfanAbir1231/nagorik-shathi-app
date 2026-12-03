import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { countByCategory } from '@/modules/opportunities/opportunity.service';
import { Link } from '@/i18n/navigation';
import { LocaleSwitcher } from '@/components/layout/LocaleSwitcher';
import { AppShowcase } from '@/components/landing/AppShowcase';
import { HeroCollage } from '@/components/landing/HeroCollage';
import { ImpactMetrics, type Metric } from '@/components/landing/ImpactMetrics';
import { Ticker } from '@/components/landing/Ticker';
import { METRICS, STORIES, TICKER } from '@/components/landing/content';
import { getSession } from '@/lib/http/session';
import type { AppLocale } from '@/i18n/routing';

/**
 * Shebar Janala landing page: the umbrella.
 *
 * Layout follows the reference design (top bar, nav, collage hero, scrolling
 * band, about block with stats), in the app's own palette. Everything about
 * using Nagorik Shathi itself (life events, how it works, FAQ) lives on
 * /nagorik-shathi, which the "Enter Nagorik Shathi" buttons open.
 */

const RING = 'focus-visible:outline-3 focus-visible:outline-stroke-focus focus-visible:outline-offset-2';

/** The two-circle mark that introduces each section label. */
function Mark() {
  return (
    <span aria-hidden="true" className="inline-flex items-center gap-0.5">
      <span className="h-3.5 w-3.5 rounded-full bg-accent-sun ring-1 ring-ramp-neutral-300" />
      <span className="h-3.5 w-2 rounded-e-full bg-surface-brand" />
    </span>
  );
}

export default async function LandingPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const bn = locale === 'bn';

  const t = await getTranslations('landing');
  const tc = await getTranslations('common');
  const tn = await getTranslations('nav');

  const [categoryCounts, session] = await Promise.all([countByCategory(), getSession()]);
  const totalProgrammes = Object.values(categoryCounts).reduce((a, b) => a + b, 0);
  const enterHref = session ? '/dashboard' : '/nagorik-shathi';

  // Placeholder figures except `programmes`, which is the real database count.
  const metrics: Metric[] = [
    { key: 'people', value: METRICS.people, suffix: '+', label: t('metricPeople') },
    { key: 'districts', value: METRICS.districts, suffix: t('metricOf64'), label: t('metricDistricts') },
    { key: 'savings', value: METRICS.savingsCrore, prefix: '৳', unit: t('metricCrore'), label: t('metricSavings') },
    { key: 'programmes', value: totalProgrammes, label: t('metricProgrammes') },
  ];

  const enterLabel = t('enterApp');
  const navLinks = [
    { href: '#top', label: t('navHome') },
    { href: '#apps', label: t('navApps') },
    { href: '#impact', label: t('navImpact') },
    { href: '#about', label: t('navAbout') },
    { href: '/contact', label: t('footerContact'), page: true },
  ] as const;

  return (
    <div id="top" className="min-h-screen bg-canvas">
      {/* ------------------------------------------------------ top bar */}
      <div className="bg-surface-brand text-white">
        <div className="mx-auto flex h-10 max-w-content items-center justify-between gap-3 ps-4 md:ps-5">
          <p className="min-w-0 truncate type-label-md">{t('topBarOrg')}</p>
          <Link
            href="/admin/login"
            className={`flex h-full items-center bg-accent-sun px-6 type-label-md text-ramp-neutral-900 [clip-path:polygon(14px_0,100%_0,100%_100%,0_100%)] hover:bg-accent-lime md:px-8 ${RING}`}
          >
            {t('enterAdmin')}
          </Link>
        </div>
      </div>

      {/* ---------------------------------------------------------- nav */}
      <header className="sticky top-0 z-appbar border-b border-stroke-subtle bg-surface/95 backdrop-blur">
        <div className="mx-auto flex h-appbar max-w-content items-center justify-between gap-3 px-4 md:px-5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt={tc('umbrellaName')} className="h-12 w-auto sm:h-14" />
          <nav aria-label={tn('mainNavigation')} className="hidden items-center gap-7 xl:flex">
            {navLinks.map((link) =>
              'page' in link ? (
                <Link key={link.href} href={link.href} className={`type-label-lg text-text-secondary hover:text-text-brand ${RING}`}>
                  {link.label}
                </Link>
              ) : (
                <a key={link.href} href={link.href} className={`type-label-lg text-text-secondary hover:text-text-brand ${RING}`}>
                  {link.label}
                </a>
              ),
            )}
          </nav>
          <div className="flex items-center gap-2">
            <LocaleSwitcher compact />
            <Link
              href={enterHref}
              className={`inline-flex min-h-12 items-center whitespace-nowrap rounded-pill bg-surface-brand px-4 type-label-lg text-text-on-brand hover:opacity-90 lg:px-5 ${RING}`}
            >
              <span className="lg:hidden">{tc('appName')}</span>
              <span className="hidden lg:inline">{enterLabel}</span>
            </Link>
          </div>
        </div>
      </header>

      <main id="main">
        {/* ------------------------------------------------------- hero */}
        <section className="relative overflow-hidden bg-ramp-neutral-100 px-4 py-12 md:px-5 lg:py-16">
          <div
            aria-hidden="true"
            className="absolute start-[38%] top-4 hidden h-20 w-40 bg-[radial-gradient(currentColor_1.5px,transparent_1.5px)] text-ramp-neutral-300 [background-size:12px_12px] lg:block"
          />
          <div className="relative mx-auto grid max-w-content items-center gap-10 lg:grid-cols-2">
            <div className="min-w-0">
              <p className="inline-flex items-center gap-2 type-label-lg text-text-primary">
                <Mark />
                {t('heroEyebrow')}
              </p>
              <h1 className="type-display-sm mt-4 text-text-primary lg:type-display-lg">{t('heroTitle')}</h1>
              <p className="type-body-lg mt-4 max-w-text text-text-secondary">{t('heroBody')}</p>

              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                <Link
                  href={enterHref}
                  className={`inline-flex min-h-14 items-center justify-center gap-2 rounded-pill bg-surface-brand px-7 type-label-lg text-text-on-brand shadow-elev-2 hover:opacity-90 ${RING}`}
                >
                  {enterLabel}
                  <ArrowRight size={22} className="icon" aria-hidden="true" />
                </Link>
                <a href="#apps" className={`type-label-lg text-text-primary underline underline-offset-4 ${RING}`}>
                  {t('viewApps')}
                </a>
              </div>
            </div>

            <div className="min-w-0">
              <HeroCollage
                photos={[STORIES[0].src, STORIES[1].src, STORIES[2].src]}
                badgeText={t('badgeText')}
                href={enterHref}
              />
              <p className="type-caption mt-3 text-center text-text-secondary">{t('storiesNote')}</p>
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------ ticker */}
        <Ticker items={TICKER.map((item) => (bn ? item.bn : item.en))} label={t('tickerLabel')} />

        {/* ------------------------------------------------------- about */}
        <section id="about" aria-labelledby="about-title" className="scroll-mt-20 bg-surface px-4 py-14 md:px-5 lg:py-20">
          <div className="mx-auto max-w-content">
            <div className="text-center">
              <p className="inline-flex items-center gap-2 type-label-lg text-text-primary">
                <Mark />
                {t('aboutEyebrow')}
              </p>
              <h2 id="about-title" className="type-display-sm mx-auto mt-3 max-w-text text-text-primary">
                {t('aboutTitle')}
              </h2>
            </div>

            <div className="mt-10 grid items-center gap-10 lg:grid-cols-2">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {[STORIES[3], STORIES[0]].map((story, i) => (
                  <figure key={story.id} className={`relative overflow-hidden rounded-xl shadow-elev-2 ${i === 1 ? 'sm:mt-8' : ''}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={story.src} alt="" width={700} height={466} loading="lazy" decoding="async" className="aspect-[4/5] w-full object-cover" />
                    <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-4 pt-12 text-white">
                      <p className="type-body-md">“{t(`story${story.id}Text`)}”</p>
                      <p className="type-label-md mt-1 text-accent-sun">
                        {t(`story${story.id}Name`)} · {t(`story${story.id}Place`)}
                      </p>
                    </figcaption>
                  </figure>
                ))}
              </div>

              <div className="min-w-0">
                <p className="type-body-lg max-w-text text-text-secondary">{t('aboutBody')}</p>
                <ul className="mt-6 flex flex-col gap-3">
                  {(['appFeatureVoice', 'appFeatureEligibility', 'appFeatureSave'] as const).map((key) => (
                    <li key={key} className="flex items-start gap-3">
                      <CheckCircle2 size={24} className="icon mt-0.5 shrink-0 text-ramp-success-600" aria-hidden="true" />
                      <span className="type-body-lg text-text-primary">{t(key)}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  href={enterHref}
                  className={`mt-7 inline-flex min-h-12 items-center gap-2 rounded-pill bg-surface-brand px-6 type-label-lg text-text-on-brand hover:opacity-90 ${RING}`}
                >
                  {enterLabel}
                  <ArrowRight size={20} className="icon" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <section id="impact" aria-labelledby="impact-title" className="mt-14 scroll-mt-20">
              <h2 id="impact-title" className="sr-only">{t('metricsTitle')}</h2>
              <ImpactMetrics metrics={metrics} />
              <p className="type-caption mt-4 text-text-secondary">{t('metricsNote')}</p>
            </section>
          </div>
        </section>

        {/* ------------------------------------------------ app slider */}
        <div id="apps" className="scroll-mt-16">
          <AppShowcase />
        </div>
      </main>

      {/* ------------------------------------------------------- footer */}
      <footer className="bg-surface-brand px-4 py-10 text-white md:px-5">
        <div className="mx-auto flex max-w-content flex-col gap-6">
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2">
            {(
              [
                ['/about', 'footerAbout'],
                ['/contact', 'footerContact'],
                ['/support', 'footerSupport'],
                ['/terms', 'footerTerms'],
                ['/privacy', 'footerPrivacy'],
              ] as const
            ).map(([href, key]) => (
              <Link key={href} href={href} className={`type-body-md inline-flex min-h-12 items-center underline ${RING}`}>
                {t(key)}
              </Link>
            ))}
            <Link href="/admin/login" className={`type-body-md inline-flex min-h-12 items-center underline ${RING}`}>
              {t('enterAdmin')}
            </Link>
          </nav>
          <div className="border-t border-white/25 pt-6">
            <p className="type-label-lg">{tc('umbrellaName')}</p>
            <p className="type-label-md text-white/80">{t('umbrellaTagline')}</p>
            <p className="type-label-md mt-2 text-white/80">{t('productOf')}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as AppLocale, namespace: 'landing' });
  return { title: t('heroTitle') };
}
