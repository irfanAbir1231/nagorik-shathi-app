import { getTranslations, setRequestLocale } from 'next-intl/server';
import { asc } from 'drizzle-orm';
import {
  ArrowRight, ArrowUpRight, Briefcase, GraduationCap, HandHeart, HeartPulse, HelpCircle, Scale,
  Search, ShieldCheck, Sprout, Store,
} from 'lucide-react';
import { db } from '@/lib/db/client';
import { lifeEventCatalog } from '@/lib/db/schema';
import { countByCategory } from '@/modules/opportunities/opportunity.service';
import { Link } from '@/i18n/navigation';
import { LocaleSwitcher } from '@/components/layout/LocaleSwitcher';
import { Mark } from '@/components/landing/OrgSections';
import { getSession } from '@/lib/http/session';
import type { AppLocale } from '@/i18n/routing';

/**
 * Nagorik Shathi's public front door.
 *
 * Layout follows the reference (floating pill nav, large centred headline, wide
 * search pill, staggered 4 + 3 grid of cards with an arrow button), in the app's
 * blue / sun-yellow / cream palette. Every category tile carries its live count
 * so nobody taps into an empty result (PRD §1.6). Public: links into signed-in
 * pages make the middleware ask a visitor to sign in on the way.
 */

const RING = 'focus-visible:outline-3 focus-visible:outline-stroke-focus focus-visible:outline-offset-2';

/** The seven topics shown as cards, in order, with the app's own category colours. */
const CARDS = [
  { key: 'scholarship', icon: GraduationCap, color: '#3F6FD8', label: { bn: 'বৃত্তি ও শিক্ষা', en: 'Scholarships and education' }, desc: 'catScholarshipDesc' },
  { key: 'healthcare', icon: HeartPulse, color: '#D9485F', label: { bn: 'চিকিৎসা', en: 'Healthcare' }, desc: 'catHealthcareDesc' },
  { key: 'social_welfare', icon: HandHeart, color: '#C2185B', label: { bn: 'ভাতা ও সামাজিক সহায়তা', en: 'Allowances and social support' }, desc: 'catSocialDesc' },
  { key: 'agriculture', icon: Sprout, color: '#3E8E41', label: { bn: 'কৃষি', en: 'Agriculture' }, desc: 'catAgricultureDesc' },
  { key: 'business', icon: Store, color: '#E07A1F', label: { bn: 'ব্যবসা ও উদ্যোগ', en: 'Business and enterprise' }, desc: 'catBusinessDesc' },
  { key: 'legal_aid', icon: Scale, color: '#6B4FBB', label: { bn: 'আইনি সহায়তা', en: 'Legal aid' }, desc: 'catLegalDesc' },
  { key: 'employment', icon: Briefcase, color: '#00838F', label: { bn: 'কাজ ও প্রশিক্ষণ', en: 'Work and training' }, desc: 'catEmploymentDesc' },
] as const;

export default async function NagorikShathiPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const bn = locale === 'bn';

  const t = await getTranslations('landing');
  const tc = await getTranslations('common');
  const ta = await getTranslations('auth');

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

  const signInHref = session ? '/dashboard' : '/login';
  const tabs = [
    { href: '#programmes', label: t('nsTabProgrammes') },
    { href: '#life-events', label: t('nsTabLife') },
    { href: '#how', label: t('nsTabHow') },
    { href: '#faq', label: t('nsTabFaq') },
  ] as const;

  const pill = 'rounded-pill border border-stroke-subtle bg-surface/95 shadow-elev-2 backdrop-blur';

  return (
    <div className="relative min-h-screen overflow-x-clip bg-canvas">
      {/* Soft glow behind the top of the page, in the brand blue and sun yellow. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[44rem]"
        style={{
          backgroundImage:
            'radial-gradient(40rem 22rem at 15% 8%, rgb(102 163 191 / 0.28), transparent 70%), radial-gradient(36rem 22rem at 85% 22%, rgb(246 251 122 / 0.38), transparent 70%)',
        }}
      />

      {/* ---------------------------------------------------- floating nav */}
      <header className="sticky top-3 z-appbar px-3 md:px-5">
        <div className="mx-auto flex max-w-content items-center justify-between gap-3">
          <Link href="/nagorik-shathi" className={`flex h-14 items-center gap-2 ps-2 pe-2 lg:pe-4 ${pill} ${RING}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icon.png" alt="" className="h-10 w-10 rounded-pill object-contain" />
            <span className="hidden whitespace-nowrap type-label-lg text-text-primary lg:inline">{tc('appName')}</span>
          </Link>

          <nav aria-label={t('nsTabProgrammes')} className={`hidden h-14 items-center gap-1 px-2 xl:flex ${pill}`}>
            {tabs.map((tab) => (
              <a
                key={tab.href}
                href={tab.href}
                className={`whitespace-nowrap rounded-pill px-3 py-2 type-label-lg text-text-secondary hover:bg-surface-brand hover:text-text-on-brand ${RING}`}
              >
                {tab.label}
              </a>
            ))}
            <Link href="/about" className={`whitespace-nowrap rounded-pill px-3 py-2 type-label-lg text-text-secondary hover:bg-surface-brand hover:text-text-on-brand ${RING}`}>
              {t('nsTabAbout')}
            </Link>
            <Link href="/" className={`inline-flex items-center gap-1 whitespace-nowrap rounded-pill px-3 py-2 type-label-lg text-text-secondary hover:bg-surface-brand hover:text-text-on-brand ${RING}`}>
              {tc('umbrellaName')}
              <ArrowUpRight size={16} className="icon" aria-hidden="true" />
            </Link>
          </nav>

          <div className={`flex h-14 items-center gap-1 ps-2 pe-2 ${pill}`}>
            <a
              href="#search"
              aria-label={tc('search')}
              className={`hidden h-10 w-10 items-center justify-center rounded-pill text-text-secondary hover:bg-surface-brand-subtle lg:flex ${RING}`}
            >
              <Search size={20} className="icon" aria-hidden="true" />
            </a>
            <LocaleSwitcher compact />
            <Link
              href={signInHref}
              className={`inline-flex h-10 items-center whitespace-nowrap rounded-pill bg-surface-brand px-5 type-label-lg text-text-on-brand hover:opacity-90 ${RING}`}
            >
              {session ? tc('viewAll') : tc('signIn')}
            </Link>
          </div>
        </div>
      </header>

      <main id="main" className="relative">
        {/* ------------------------------------------------------- hero */}
        <section id="search" className="scroll-mt-24 px-4 pb-10 pt-14 text-center md:px-5 lg:pt-20">
          <div className="mx-auto max-w-4xl">
            <h1 className="type-display-sm text-text-primary lg:type-display-lg">{t('heroTitle')}</h1>
            <p className="type-body-lg mx-auto mt-4 max-w-text text-text-secondary">{t('heroBody')}</p>

            <form
              action={`/${locale}/opportunities`}
              method="get"
              role="search"
              className={`mx-auto mt-8 flex max-w-2xl items-center gap-2 p-2 ps-5 ${pill}`}
            >
              <Search size={22} className="icon shrink-0 text-text-secondary" aria-hidden="true" />
              <label htmlFor="ns-search" className="sr-only">
                {t('searchPlaceholder')}
              </label>
              <input
                id="ns-search"
                name="q"
                type="search"
                autoComplete="off"
                placeholder={t('searchPlaceholder')}
                className="min-h-12 min-w-0 flex-1 bg-transparent type-body-lg text-text-primary placeholder:text-text-tertiary focus:outline-none"
              />
              <button
                type="submit"
                className={`min-h-12 shrink-0 rounded-pill bg-surface-brand px-6 type-label-lg text-text-on-brand hover:opacity-90 ${RING}`}
              >
                {t('searchButton')}
              </button>
            </form>

            {!session ? (
              <p className="type-body-md mt-5 text-text-secondary">
                {t('searchNewHere')}{' '}
                <Link href="/register" className="type-label-lg text-text-link underline">
                  {ta('createAccountLink')}
                </Link>
                <span aria-hidden="true"> · </span>
                {t('searchHaveAccount')}{' '}
                <Link href="/login" className="type-label-lg text-text-link underline">
                  {tc('signIn')}
                </Link>
              </p>
            ) : null}
          </div>
        </section>

        {/* -------------------------------------------- topic cards (4 + 3) */}
        <section id="programmes" aria-labelledby="browse-title" className="scroll-mt-24 px-4 pb-16 md:px-5">
          <div className="mx-auto max-w-content">
            <h2 id="browse-title" className="type-heading-lg text-center text-text-primary">{t('nsBrowseTitle')}</h2>
            <p className="type-body-md mt-1 text-center text-text-secondary">{t('nsBrowseBody')}</p>

            <ul className="mt-8 flex flex-wrap justify-center gap-5">
              {CARDS.map(({ key, icon: Icon, color, label, desc }) => (
                <li key={key} className="basis-full lg:basis-[calc(50%-0.625rem)] xl:basis-[calc(25%-0.9375rem)]">
                  <Link
                    href={{ pathname: '/opportunities', query: { category: key } }}
                    className={`group flex h-full flex-col overflow-hidden rounded-2xl border border-stroke-subtle bg-surface p-3 shadow-elev-1 transition-shadow duration-moderate hover:shadow-elev-4 ${RING}`}
                  >
                    <span
                      className="relative flex aspect-[16/10] items-center justify-center overflow-hidden rounded-xl"
                      style={{ backgroundImage: `linear-gradient(135deg, ${color}2e, ${color}0f)` }}
                    >
                      <Icon size={120} strokeWidth={1.25} className="icon absolute -bottom-6 -end-4 opacity-15" style={{ color }} aria-hidden="true" />
                      <span className="relative flex h-20 w-20 items-center justify-center rounded-full bg-surface shadow-elev-2">
                        <Icon size={38} className="icon" style={{ color }} aria-hidden="true" />
                      </span>
                    </span>
                    <span className="mt-4 block px-1 type-heading-sm text-text-primary">{bn ? label.bn : label.en}</span>
                    <span className="mt-1 block flex-1 px-1 type-body-md text-text-secondary">{t(desc)}</span>
                    <span className="mt-4 flex items-center justify-between gap-2 px-1 pb-1">
                      <span className="type-label-md tabular text-text-secondary">{t('catCount', { n: categoryCounts[key] ?? 0 })}</span>
                      <span
                        aria-hidden="true"
                        className="flex h-10 w-10 items-center justify-center rounded-full border border-stroke-default text-text-secondary transition-colors duration-moderate group-hover:border-transparent group-hover:bg-surface-brand group-hover:text-text-on-brand"
                      >
                        <ArrowUpRight size={20} className="icon" />
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ------------------------------------------------ life events */}
        <section id="life-events" aria-labelledby="life-title" className="scroll-mt-24 bg-surface px-4 py-16 md:px-5">
          <div className="mx-auto max-w-content">
            <div className="text-center">
              <p className="inline-flex items-center gap-2 type-label-lg text-text-primary"><Mark />{t('nsTabLife')}</p>
              <h2 id="life-title" className="type-display-sm mx-auto mt-3 max-w-text text-text-primary">{t('lifeEventsTitle')}</h2>
              <p className="type-body-lg mx-auto mt-3 max-w-text text-text-secondary">{t('lifeEventsBody')}</p>
            </div>
            <ul className="mt-10 grid grid-cols-1 gap-3 lg:grid-cols-2 xl:grid-cols-3">
              {events.map((event) => (
                <li key={event.code}>
                  <Link
                    href={{ pathname: '/opportunities', query: { lifeEvent: event.code } }}
                    className={`group flex h-full min-h-24 items-start gap-3 rounded-2xl border border-stroke-subtle bg-canvas p-4 transition-shadow duration-moderate hover:shadow-elev-3 ${RING}`}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="type-label-lg block text-text-primary">{bn ? event.labelBn : event.label}</span>
                      <span className="type-body-md mt-1 block text-text-secondary">{bn ? event.descriptionBn : event.description}</span>
                    </span>
                    <span
                      aria-hidden="true"
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-stroke-default text-text-secondary transition-colors duration-moderate group-hover:border-transparent group-hover:bg-surface-brand group-hover:text-text-on-brand"
                    >
                      <ArrowUpRight size={20} className="icon" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ------------------------------------------------ how it works */}
        <section id="how" aria-labelledby="how-title" className="scroll-mt-24 px-4 py-16 md:px-5">
          <div className="mx-auto max-w-content">
            <div className="text-center">
              <h2 id="how-title" className="type-display-sm mx-auto max-w-text text-text-primary">{t('howItWorks')}</h2>
            </div>
            <ol className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-2 xl:grid-cols-4">
              {[1, 2, 3, 4].map((step) => (
                <li key={step} className="rounded-2xl border border-stroke-subtle bg-surface p-6 shadow-elev-1">
                  <span
                    aria-hidden="true"
                    className="flex h-11 w-11 items-center justify-center rounded-full bg-accent-sun type-label-lg tabular text-ramp-neutral-900"
                  >
                    {step}
                  </span>
                  <h3 className="type-heading-sm mt-4 text-text-primary">{t(`step${step}Title`)}</h3>
                  <p className="type-body-md mt-1 text-text-secondary">{t(`step${step}Body`)}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ------------------------------------------------------- trust */}
        <section aria-labelledby="trust-title" className="bg-surface-brand px-4 py-16 text-white md:px-5">
          <div className="mx-auto max-w-content">
            <h2 id="trust-title" className="type-display-sm text-center">{t('trustTitle')}</h2>
            <ul className="mt-10 grid grid-cols-1 gap-4 lg:grid-cols-2">
              {(['trustRules', 'trustEvidence', 'trustHonesty', 'trustNoGuess'] as const).map((key) => (
                <li key={key} className="flex items-start gap-3 rounded-2xl border border-white/20 bg-white/5 p-5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent-sun text-ramp-neutral-900">
                    <ShieldCheck size={22} className="icon" aria-hidden="true" />
                  </span>
                  <span className="type-body-lg">{t(key)}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* --------------------------------------------------------- FAQ */}
        <section id="faq" aria-labelledby="faq-title" className="scroll-mt-24 px-4 py-16 md:px-5">
          <div className="mx-auto max-w-3xl">
            <div className="text-center">
              <p className="inline-flex items-center gap-2 type-label-lg text-text-primary"><Mark />{t('nsTabFaq')}</p>
              <h2 id="faq-title" className="type-display-sm mt-3 text-text-primary">{t('faqTitle')}</h2>
            </div>
            <div className="mt-8 flex flex-col gap-3">
              {[1, 2, 3, 4].map((n) => (
                <details key={n} className="group rounded-2xl border border-stroke-subtle bg-surface p-5 shadow-elev-1">
                  <summary className={`flex min-h-12 cursor-pointer list-none items-center gap-3 type-label-lg text-text-primary ${RING}`}>
                    <HelpCircle size={20} className="icon shrink-0 text-text-secondary" aria-hidden="true" />
                    <span className="min-w-0 flex-1">{t(`faq${n}Q`)}</span>
                    <span aria-hidden="true" className="type-body-lg text-text-secondary group-open:hidden">+</span>
                    <span aria-hidden="true" className="type-body-lg hidden text-text-secondary group-open:inline">−</span>
                  </summary>
                  <p className="type-body-lg mt-3 text-text-secondary">{t(`faq${n}A`)}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ------------------------------------------------- sign-in band */}
        {!session ? (
          <section className="px-4 pb-16 md:px-5">
            <div className="mx-auto flex max-w-content flex-col items-center gap-5 rounded-2xl bg-surface-brand px-6 py-12 text-center text-white md:px-12">
              <h2 className="type-display-sm max-w-text">{t('nsSignInBand')}</h2>
              <div className="flex flex-wrap justify-center gap-3">
                <Link href="/login" className={`inline-flex min-h-14 items-center gap-2 rounded-pill bg-accent-sun px-7 type-label-lg text-ramp-neutral-900 hover:bg-accent-lime ${RING}`}>
                  {tc('signIn')}
                  <ArrowRight size={22} className="icon" aria-hidden="true" />
                </Link>
                <Link href="/register" className={`inline-flex min-h-14 items-center rounded-pill border-1.5 border-white/70 px-7 type-label-lg text-white hover:bg-white/15 ${RING}`}>
                  {ta('createAccountLink')}
                </Link>
              </div>
            </div>
          </section>
        ) : null}
      </main>

      <footer className="bg-surface-brand px-4 py-8 text-white md:px-5">
        <nav aria-label="Footer" className="mx-auto flex max-w-content flex-wrap gap-x-6 gap-y-2">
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
          <Link href="/" className={`type-body-md inline-flex min-h-12 items-center underline ${RING}`}>
            {t('backToShebar')}
          </Link>
        </nav>
      </footer>
    </div>
  );
}

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as AppLocale, namespace: 'common' });
  return { title: t('appName') };
}
