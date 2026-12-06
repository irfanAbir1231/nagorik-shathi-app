import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { countByCategory } from '@/modules/opportunities/opportunity.service';
import { Link } from '@/i18n/navigation';
import { LocaleSwitcher } from '@/components/layout/LocaleSwitcher';
import { AppShowcase } from '@/components/landing/AppShowcase';
import { HeroCollage } from '@/components/landing/HeroCollage';
import { ImpactMetrics, type Metric } from '@/components/landing/ImpactMetrics';
import { Ticker } from '@/components/landing/Ticker';
import { GoalsSection, Heading, Mark, MissionSection, ProcessSection, ValuesSection, WorkIntro } from '@/components/landing/OrgSections';
import { METRICS, STORIES, TICKER } from '@/components/landing/content';
import { getSession } from '@/lib/http/session';
import type { AppLocale } from '@/i18n/routing';

/**
 * Shebar Janala landing page: the initiative itself, not a product site.
 * Mission, goals, process, values and impact come first; the apps appear under
 * "Our work". There is exactly one link into Nagorik Shathi (the nav).
 */

const RING = 'focus-visible:outline-3 focus-visible:outline-stroke-focus focus-visible:outline-offset-2';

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

  const navLinks = [
    { href: '#mission', label: t('navMission') },
    { href: '#goals', label: t('navGoals') },
    { href: '#process', label: t('navProcess') },
    { href: '#impact', label: t('navImpact') },
    { href: '#work', label: t('navWork') },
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
            {navLinks.map((link) => (
              <a key={link.href} href={link.href} className={`type-label-lg text-text-secondary hover:text-text-brand ${RING}`}>
                {link.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <LocaleSwitcher compact />
            <Link
              href={enterHref}
              className={`inline-flex min-h-12 items-center whitespace-nowrap rounded-pill bg-surface-brand px-4 type-label-lg text-text-on-brand hover:opacity-90 lg:px-5 ${RING}`}
            >
              {t('navNagorik')}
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
              <h1 className="type-display-sm mt-4 text-text-primary lg:type-display-lg">{t('heroOrgTitle')}</h1>
              <p className="type-body-lg mt-4 max-w-text text-text-secondary">{t('heroOrgBody')}</p>

              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                <a
                  href="#mission"
                  className={`inline-flex min-h-14 items-center justify-center gap-2 rounded-pill bg-surface-brand px-7 type-label-lg text-text-on-brand shadow-elev-2 hover:opacity-90 ${RING}`}
                >
                  {t('heroMission')}
                  <ArrowRight size={22} className="icon" aria-hidden="true" />
                </a>
                <a href="#work" className={`type-label-lg text-text-primary underline underline-offset-4 ${RING}`}>
                  {t('heroWork')}
                </a>
              </div>
            </div>

            <div className="min-w-0">
              <HeroCollage photos={[STORIES[0].src, STORIES[1].src, STORIES[2].src]} badgeText={t('heroMission')} href="#mission" />
              <p className="type-caption mt-3 text-center text-text-secondary">{t('storiesNote')}</p>
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------ ticker */}
        <Ticker items={TICKER.map((item) => (bn ? item.bn : item.en))} label={t('tickerLabel')} />

        <MissionSection />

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
                  {(['aboutB1', 'aboutB2', 'aboutB3'] as const).map((key) => (
                    <li key={key} className="flex items-start gap-3">
                      <CheckCircle2 size={24} className="icon mt-0.5 shrink-0 text-ramp-success-600" aria-hidden="true" />
                      <span className="type-body-lg text-text-primary">{t(key)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        <GoalsSection />
        <ProcessSection />
        <ValuesSection />

        {/* -------------------------------------------------- impact */}
        <section aria-labelledby="impact-title" className="bg-surface px-4 py-14 md:px-5 lg:py-20">
          <div className="mx-auto max-w-content">
            <section id="impact" aria-labelledby="impact-title" className="scroll-mt-20">
              <div className="mb-10">
                <Heading id="impact-title" eyebrow={t('navImpact')} title={t('metricsTitle')} />
              </div>
              <ImpactMetrics metrics={metrics} />
              <p className="type-caption mt-4 text-text-secondary">{t('metricsNote')}</p>
            </section>
          </div>
        </section>

        {/* ------------------------------------------------- our work */}
        <WorkIntro />
        <AppShowcase />

        {/* ------------------------------------------------- work with us */}
        <section aria-labelledby="join-title" className="px-4 py-14 md:px-5 lg:py-20">
          <div className="mx-auto flex max-w-content flex-col items-center gap-5 rounded-xl bg-surface-brand px-6 py-12 text-center text-white md:px-12">
            <h2 id="join-title" className="type-display-sm max-w-text">{t('joinTitle')}</h2>
            <p className="type-body-lg max-w-text text-white/85">{t('joinBody')}</p>
            <Link
              href="/contact"
              className={`inline-flex min-h-14 items-center gap-2 rounded-pill bg-accent-sun px-7 type-label-lg text-ramp-neutral-900 hover:bg-accent-lime ${RING}`}
            >
              {t('joinButton')}
              <ArrowRight size={22} className="icon" aria-hidden="true" />
            </Link>
          </div>
        </section>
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
