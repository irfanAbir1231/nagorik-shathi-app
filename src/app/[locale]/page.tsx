import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ArrowRight } from 'lucide-react';
import { countByCategory } from '@/modules/opportunities/opportunity.service';
import { Link } from '@/i18n/navigation';
import { LocaleSwitcher } from '@/components/layout/LocaleSwitcher';
import { AppShowcase } from '@/components/landing/AppShowcase';
import { HeroSlider } from '@/components/landing/HeroSlider';
import { ImpactMetrics, type Metric } from '@/components/landing/ImpactMetrics';
import { METRICS, STORIES } from '@/components/landing/content';
import { Num } from '@/components/primitives/Money';
import { getSession } from '@/lib/http/session';
import type { AppLocale } from '@/i18n/routing';

/**
 * Shebar Janala landing page: the umbrella. Hero with user stories, impact
 * numbers and the app slider. Everything about using Nagorik Shathi itself
 * (life events, how it works, FAQ) lives on /nagorik-shathi, which the
 * "Enter Nagorik Shathi" button opens.
 */

export default async function LandingPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const bn = locale === 'bn';

  const t = await getTranslations('landing');
  const tc = await getTranslations('common');

  const [categoryCounts, session] = await Promise.all([
    countByCategory(),
    getSession(),
  ]);

  const totalProgrammes = Object.values(categoryCounts).reduce((a, b) => a + b, 0);

  // Placeholder figures except `programmes`, which is the real database count.
  const metrics: Metric[] = [
    { key: 'people', value: METRICS.people, suffix: '+', label: t('metricPeople') },
    { key: 'districts', value: METRICS.districts, suffix: t('metricOf64'), label: t('metricDistricts') },
    { key: 'savings', value: METRICS.savingsCrore, prefix: '৳', unit: t('metricCrore'), label: t('metricSavings') },
    { key: 'programmes', value: totalProgrammes, label: t('metricProgrammes') },
    { key: 'guides', value: METRICS.guides, suffix: '+', label: t('metricGuides') },
    { key: 'languages', value: METRICS.languages, label: t('metricLanguages') },
  ];

  return (
    <div className="min-h-screen bg-canvas">
      {/* ---------------------------------------------------------- header */}
      <header className="sticky top-0 z-appbar border-b border-stroke-subtle bg-surface/95 backdrop-blur">
        <div className="mx-auto flex h-appbar max-w-content items-center justify-between gap-3 px-4 md:px-5">
          <div className="flex min-w-0 items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png" alt={tc('umbrellaName')} className="h-12 w-auto sm:h-14" />
          </div>
          <div className="flex items-center gap-2">
            <LocaleSwitcher compact />
            <Link
              href="/admin/login"
              className="hidden min-h-12 items-center rounded-md px-3 type-label-lg text-text-secondary hover:bg-surface-brand-subtle focus-visible:outline-3 focus-visible:outline-stroke-focus focus-visible:outline-offset-2 lg:inline-flex"
            >
              {t('enterAdmin')}
            </Link>
            <Link
              href={session ? '/dashboard' : '/nagorik-shathi'}
              className="inline-flex min-h-12 items-center whitespace-nowrap rounded-pill bg-surface-brand px-4 type-label-lg text-text-on-brand hover:opacity-90 focus-visible:outline-3 focus-visible:outline-stroke-focus focus-visible:outline-offset-2 lg:px-5"
            >
              <span className="lg:hidden">{tc('appName')}</span>
              <span className="hidden lg:inline">{t('enterApp')}</span>
            </Link>
          </div>
        </div>
      </header>

      <main id="main">
        {/* ------------------------------------------------------- hero */}
        <section className="bg-hero rounded-b-2xl px-4 py-12 shadow-elev-3 md:px-5 lg:py-16">
          <div className="mx-auto grid max-w-content items-center gap-10 lg:grid-cols-2">
            <div className="min-w-0">
              <p className="inline-flex rounded-pill bg-white/15 px-4 py-1.5 type-label-md text-accent-sun">{tc('tagline')}</p>
              <h1 className="type-display-sm mt-3 text-white lg:type-display-lg">{t('heroTitle')}</h1>
              <p className="type-body-lg mt-4 text-ramp-green-100">{t('heroBody')}</p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  href={session ? '/dashboard' : '/nagorik-shathi'}
                  className="inline-flex min-h-16 items-center justify-center gap-2 rounded-pill bg-accent-sun px-7 type-label-lg text-ramp-neutral-900 shadow-elev-3 hover:bg-accent-lime focus-visible:outline-3 focus-visible:outline-white focus-visible:outline-offset-2"
                >
                  {t('enterApp')}
                  <ArrowRight size={24} className="icon" aria-hidden="true" />
                </Link>
              </div>

              <p className="type-body-md mt-6 text-ramp-green-100">
                <Num value={totalProgrammes} />{' '}
                {bn ? 'কর্মসূচি, ৬৪ জেলা, ২ ভাষা।' : 'programmes · 64 districts · 2 languages.'}
              </p>
            </div>

            <div className="min-w-0">
              <HeroSlider
                slides={STORIES.map((story) => ({
                  src: story.src,
                  name: t(`story${story.id}Name`),
                  place: t(`story${story.id}Place`),
                  text: t(`story${story.id}Text`),
                }))}
                labels={{
                  region: t('storiesLabel'),
                  prev: t('storyPrev'),
                  next: t('storyNext'),
                  pause: t('storyPause'),
                  play: t('storyPlay'),
                  goTo: STORIES.map((story) => t('storyGoTo', { n: story.id })),
                  note: t('storiesNote'),
                }}
              />
              <p className="type-caption mt-2 text-ramp-green-100">{t('storiesNote')}</p>
            </div>
          </div>
        </section>

        {/* ----------------------------------------------------- metrics */}
        <section aria-labelledby="impact-title" className="mx-auto max-w-content px-4 py-10 md:px-5">
          <h2 id="impact-title" className="type-heading-lg text-text-primary">{t('metricsTitle')}</h2>
          <div className="mt-6">
            <ImpactMetrics metrics={metrics} />
          </div>
          <p className="type-caption mt-3 text-text-secondary">{t('metricsNote')}</p>
        </section>

        {/* ------------------------------------------------ app slider */}
        <AppShowcase />
      </main>

      {/* ------------------------------------------------------- footer */}
      <footer className="border-t border-stroke-subtle bg-surface px-4 py-8 md:px-5">
        <div className="mx-auto flex max-w-content flex-col gap-5">
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2">
            <Link
              href="/about"
              className="type-body-md inline-flex min-h-12 items-center text-text-link underline focus-visible:outline-3 focus-visible:outline-stroke-focus focus-visible:outline-offset-2"
            >
              {t('footerAbout')}
            </Link>
            <Link
              href="/contact"
              className="type-body-md inline-flex min-h-12 items-center text-text-link underline focus-visible:outline-3 focus-visible:outline-stroke-focus focus-visible:outline-offset-2"
            >
              {t('footerContact')}
            </Link>
            <Link
              href="/support"
              className="type-body-md inline-flex min-h-12 items-center text-text-link underline focus-visible:outline-3 focus-visible:outline-stroke-focus focus-visible:outline-offset-2"
            >
              {t('footerSupport')}
            </Link>
            <Link
              href="/terms"
              className="type-body-md inline-flex min-h-12 items-center text-text-link underline focus-visible:outline-3 focus-visible:outline-stroke-focus focus-visible:outline-offset-2"
            >
              {t('footerTerms')}
            </Link>
            <Link
              href="/privacy"
              className="type-body-md inline-flex min-h-12 items-center text-text-link underline focus-visible:outline-3 focus-visible:outline-stroke-focus focus-visible:outline-offset-2"
            >
              {t('footerPrivacy')}
            </Link>
            <Link
              href="/admin/login"
              className="type-body-md inline-flex min-h-12 items-center text-text-link underline focus-visible:outline-3 focus-visible:outline-stroke-focus focus-visible:outline-offset-2"
            >
              {t('enterAdmin')}
            </Link>
          </nav>
          <div className="border-t border-stroke-subtle pt-5 text-center">
            <p className="type-label-lg text-text-primary">{tc('umbrellaName')}</p>
            <p className="type-label-md text-text-secondary">{t('umbrellaTagline')}</p>
            <p className="type-label-md mt-2 text-text-secondary">{t('productOf')}</p>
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
