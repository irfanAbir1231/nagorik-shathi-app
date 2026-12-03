import { getTranslations, setRequestLocale } from 'next-intl/server';
import { asc } from 'drizzle-orm';
import {
  GraduationCap, HeartPulse, Landmark, HandHeart, Sprout, Store, Scale, Briefcase,
  ShieldCheck, FileSearch, MessageSquareQuote, HelpCircle, ArrowRight,
} from 'lucide-react';
import { db } from '@/lib/db/client';
import { lifeEventCatalog } from '@/lib/db/schema';
import { countByCategory } from '@/modules/opportunities/opportunity.service';
import { Link } from '@/i18n/navigation';
import { LocaleSwitcher } from '@/components/layout/LocaleSwitcher';
import { Card, Section } from '@/components/primitives/Card';
import { AppShowcase } from '@/components/landing/AppShowcase';
import { HeroSlider } from '@/components/landing/HeroSlider';
import { ImpactMetrics, type Metric } from '@/components/landing/ImpactMetrics';
import { METRICS, STORIES } from '@/components/landing/content';
import { Num } from '@/components/primitives/Money';
import { getSession } from '@/lib/http/session';
import type { AppLocale } from '@/i18n/routing';

/**
 * Landing page — PRD §58.
 *
 * Structured around PRD §1.6: instead of asking which department the citizen
 * wants, it asks what happened in their life. The life-event grid is therefore
 * the primary call to action, placed above the feature list, and each chip
 * carries a live count so a citizen never taps into an empty result.
 */

const CATEGORY_ICONS: Record<string, typeof GraduationCap> = {
  scholarship: GraduationCap,
  healthcare: HeartPulse,
  social_welfare: HandHeart,
  agriculture: Sprout,
  business: Store,
  legal_aid: Scale,
  employment: Briefcase,
  financial: Landmark,
  training: FileSearch,
  disaster: ShieldCheck,
  research: MessageSquareQuote,
};

/** The same accent per category as the app. Decorative: the name is always shown too. */
const CATEGORY_COLORS: Record<string, string> = {
  scholarship: '#3F6FD8',
  healthcare: '#D9485F',
  agriculture: '#3E8E41',
  business: '#E07A1F',
  legal_aid: '#6B4FBB',
  employment: '#00838F',
  financial: '#B07A00',
  social_welfare: '#C2185B',
  training: '#5D7A1F',
  disaster: '#1565C0',
  research: '#7B5E3B',
};

const CATEGORY_LABELS: Record<string, { bn: string; en: string }> = {
  scholarship: { bn: 'বৃত্তি ও শিক্ষা', en: 'Scholarships and education' },
  healthcare: { bn: 'চিকিৎসা', en: 'Healthcare' },
  social_welfare: { bn: 'ভাতা ও সামাজিক সহায়তা', en: 'Allowances and social support' },
  agriculture: { bn: 'কৃষি', en: 'Agriculture' },
  business: { bn: 'ব্যবসা ও উদ্যোগ', en: 'Business and enterprise' },
  legal_aid: { bn: 'আইনি সহায়তা', en: 'Legal aid' },
  employment: { bn: 'কাজ ও প্রশিক্ষণ', en: 'Work and training' },
  financial: { bn: 'ব্যাংক ও ঋণ', en: 'Banking and loans' },
  training: { bn: 'দক্ষতা প্রশিক্ষণ', en: 'Skills training' },
  disaster: { bn: 'দুর্যোগ সহায়তা', en: 'Disaster support' },
  research: { bn: 'গবেষণা', en: 'Research' },
};

export default async function LandingPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const bn = locale === 'bn';

  const t = await getTranslations('landing');
  const tc = await getTranslations('common');

  const [events, categoryCounts, session] = await Promise.all([
    db
      .select({
        code: lifeEventCatalog.code,
        label: lifeEventCatalog.label,
        labelBn: lifeEventCatalog.labelBn,
        description: lifeEventCatalog.description,
        descriptionBn: lifeEventCatalog.descriptionBn,
      })
      .from(lifeEventCatalog)
      .orderBy(asc(lifeEventCatalog.sortOrder)),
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
              href={session ? '/dashboard' : '/login'}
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
                  href={session ? '/chat' : { pathname: '/login', query: { next: '/chat' } }}
                  className="inline-flex min-h-16 items-center justify-center gap-2 rounded-pill bg-accent-sun px-7 type-label-lg text-ramp-neutral-900 shadow-elev-3 hover:bg-accent-lime focus-visible:outline-3 focus-visible:outline-white focus-visible:outline-offset-2"
                >
                  {t('startConversation')}
                  <ArrowRight size={24} className="icon" aria-hidden="true" />
                </Link>
                <Link
                  href="/opportunities"
                  className="inline-flex min-h-16 items-center justify-center rounded-pill border-1.5 border-white/70 px-7 type-label-lg text-white hover:bg-white/15 focus-visible:outline-3 focus-visible:outline-white focus-visible:outline-offset-2"
                >
                  {t('browseProgrammes')}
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

        {/* ------------------------------------------------ life events */}
        <section className="mx-auto max-w-content px-4 py-10 md:px-5">
          <h2 className="type-heading-lg text-text-primary">{t('lifeEventsTitle')}</h2>
          <p className="type-body-lg mt-2 text-text-secondary measure">{t('lifeEventsBody')}</p>

          <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <li key={event.code}>
                <Link
                  href={{ pathname: '/opportunities', query: { lifeEvent: event.code } }}
                  className="group flex min-h-20 items-start gap-3 rounded-lg border border-stroke-subtle bg-surface p-4 shadow-elev-1 transition-colors duration-fast hover:border-stroke-brand hover:bg-surface-brand-subtle focus-visible:outline-3 focus-visible:outline-stroke-focus focus-visible:outline-offset-2"
                >
                  <span className="min-w-0 flex-1">
                    <span className="type-body-lg block text-text-primary">
                      {bn ? event.labelBn : event.label}
                    </span>
                    <span className="type-body-md mt-1 block text-text-secondary">
                      {bn ? event.descriptionBn : event.description}
                    </span>
                  </span>
                  <ArrowRight
                    size={20}
                    className="icon mt-1 shrink-0 text-text-secondary transition-transform duration-fast group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* ------------------------------------------------ how it works */}
        <section className="bg-surface px-4 py-10 md:px-5">
          <div className="mx-auto max-w-content">
            <h2 className="type-heading-lg text-text-primary">{t('howItWorks')}</h2>
            <ol className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((step) => (
                <li key={step} className="flex flex-col gap-3">
                  {/* Numbered circles, not abstract dots — BDS §9.5 maps this
                      onto the USSD menu model citizens already have. */}
                  <span
                    aria-hidden="true"
                    className="flex h-10 w-10 items-center justify-center rounded-pill bg-accent-sun type-label-lg tabular text-ramp-neutral-900 shadow-elev-1"
                  >
                    {step}
                  </span>
                  <span className="type-heading-sm text-text-primary">{t(`step${step}Title`)}</span>
                  <span className="type-body-md text-text-secondary">{t(`step${step}Body`)}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* -------------------------------------------------- categories */}
        <Section
          title={t('categoriesTitle')}
          className="mx-auto max-w-content px-4 py-10 md:px-5"
          headingLevel="h2"
        >
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {Object.entries(categoryCounts)
              .sort((a, b) => b[1] - a[1])
              .map(([category, n]) => {
                const Icon = CATEGORY_ICONS[category] ?? Landmark;
                const label = CATEGORY_LABELS[category];
                return (
                  <li key={category}>
                    <Link
                      href={{ pathname: '/opportunities', query: { category } }}
                      className="flex min-h-16 items-center gap-3 rounded-lg border border-stroke-subtle bg-surface p-4 shadow-elev-1 transition-colors duration-fast hover:border-stroke-brand focus-visible:outline-3 focus-visible:outline-stroke-focus focus-visible:outline-offset-2"
                    >
                      <span
                        aria-hidden="true"
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-pill border"
                        style={{
                          color: CATEGORY_COLORS[category],
                          borderColor: CATEGORY_COLORS[category],
                          backgroundColor: `${CATEGORY_COLORS[category] ?? '#607D8B'}14`,
                        }}
                      >
                        <Icon size={24} className="icon" />
                      </span>
                      <span className="type-body-lg min-w-0 flex-1 text-text-primary">
                        {label ? (bn ? label.bn : label.en) : category}
                      </span>
                      <span className="type-label-md shrink-0 tabular text-text-secondary">
                        <Num value={n} />
                      </span>
                    </Link>
                  </li>
                );
              })}
          </ul>
        </Section>

        {/* ------------------------------------------------------- trust */}
        <section className="bg-surface px-4 py-10 md:px-5">
          <div className="mx-auto max-w-content">
            <h2 className="type-heading-lg text-text-primary">{t('trustTitle')}</h2>
            <ul className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
              {(['trustRules', 'trustEvidence', 'trustHonesty', 'trustNoGuess'] as const).map((key) => (
                <li key={key} className="flex items-start gap-3">
                  <ShieldCheck size={24} className="icon mt-0.5 shrink-0 text-ramp-success-600" aria-hidden="true" />
                  <span className="type-body-lg text-text-primary measure">{t(key)}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* --------------------------------------------------------- FAQ */}
        <Section title={t('faqTitle')} className="mx-auto max-w-content px-4 py-10 md:px-5" headingLevel="h2">
          <div className="flex max-w-text flex-col gap-3">
            {[1, 2, 3, 4].map((n) => (
              <Card key={n} padding="default">
                <details className="group">
                  <summary className="flex min-h-12 cursor-pointer list-none items-center gap-3 type-label-lg text-text-primary focus-visible:outline-3 focus-visible:outline-stroke-focus focus-visible:outline-offset-2">
                    <HelpCircle size={20} className="icon shrink-0 text-text-secondary" aria-hidden="true" />
                    <span className="min-w-0 flex-1">{t(`faq${n}Q`)}</span>
                    <span aria-hidden="true" className="type-body-lg text-text-secondary group-open:hidden">
                      +
                    </span>
                    <span aria-hidden="true" className="type-body-lg hidden text-text-secondary group-open:inline">
                      −
                    </span>
                  </summary>
                  <p className="type-body-lg mt-3 text-text-secondary">{t(`faq${n}A`)}</p>
                </details>
              </Card>
            ))}
          </div>
        </Section>

        {/* ------------------------------------------------- final CTA */}
        <section className="px-4 py-10 md:px-5">
          <div className="bg-hero mx-auto flex max-w-content flex-col items-start gap-5 rounded-xl p-7 shadow-elev-3 md:p-10">
            <h2 className="type-heading-lg text-white measure">{t('heroTitle')}</h2>
            <Link
              href={session ? '/chat' : { pathname: '/login', query: { next: '/chat' } }}
              className="inline-flex min-h-16 items-center justify-center gap-2 rounded-pill bg-accent-sun px-7 type-label-lg text-ramp-neutral-900 hover:bg-accent-lime focus-visible:outline-3 focus-visible:outline-white focus-visible:outline-offset-2"
            >
              {t('startConversation')}
              <ArrowRight size={24} className="icon" aria-hidden="true" />
            </Link>
          </div>
        </section>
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
