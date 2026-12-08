import { getTranslations, setRequestLocale } from 'next-intl/server';
import { asc } from 'drizzle-orm';
import {
  ArrowRight, ArrowUpRight, BadgeCheck, Baby, Briefcase, ChevronDown, FileSearch, GraduationCap, HandHeart,
  HeartPulse, MessageCircleQuestion, Scale, Search, Sprout, Store,
} from 'lucide-react';
import { db } from '@/lib/db/client';
import { lifeEventCatalog } from '@/lib/db/schema';
import { countByCategory } from '@/modules/opportunities/opportunity.service';
import { Link } from '@/i18n/navigation';
import { TopicMarquee } from '@/components/landing/TopicMarquee';
import { LocaleSwitcher } from '@/components/layout/LocaleSwitcher';
import { getSession } from '@/lib/http/session';
import { RevealObserver } from '@/components/motion/RevealObserver';
import { heroDelay, parallax, revealDelay } from '@/components/motion/reveal';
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
  { key: 'scholarship', icon: GraduationCap, color: '#3F6FD8', label: { bn: 'বৃত্তি ও শিক্ষা', en: 'Scholarships' }, desc: 'catScholarshipDesc' },
  { key: 'healthcare', icon: HeartPulse, color: '#D9485F', label: { bn: 'চিকিৎসা', en: 'Healthcare' }, desc: 'catHealthcareDesc' },
  { key: 'social_welfare', icon: HandHeart, color: '#C2185B', label: { bn: 'ভাতা', en: 'Allowances' }, desc: 'catSocialDesc' },
  { key: 'agriculture', icon: Sprout, color: '#3E8E41', label: { bn: 'কৃষি', en: 'Agriculture' }, desc: 'catAgricultureDesc' },
  { key: 'business', icon: Store, color: '#E07A1F', label: { bn: 'ব্যবসা', en: 'Business' }, desc: 'catBusinessDesc' },
  { key: 'legal_aid', icon: Scale, color: '#6B4FBB', label: { bn: 'আইনি সহায়তা', en: 'Legal aid' }, desc: 'catLegalDesc' },
  { key: 'employment', icon: Briefcase, color: '#00838F', label: { bn: 'কাজ ও প্রশিক্ষণ', en: 'Work and training' }, desc: 'catEmploymentDesc' },
] as const;

/** Four life events shown large in the band; the rest appear as chips. */
const FEATURED_EVENTS = [
  { code: 'pregnancy', icon: Baby },
  { code: 'higher_education', icon: GraduationCap },
  { code: 'entrepreneurship', icon: Store },
  { code: 'job_loss', icon: Briefcase },
] as const;

/** Pastel cards for "Our purpose". Dark ink on every card, so they read in any theme. */
const PURPOSE = [
  { n: 1, icon: Scale, bg: '#D7E8D4', span: 'xl:col-span-7' },
  { n: 2, icon: FileSearch, bg: '#D2E2F1', span: 'xl:col-span-5' },
  { n: 3, icon: BadgeCheck, bg: '#F2D8DD', span: 'xl:col-span-5' },
  { n: 4, icon: MessageCircleQuestion, bg: '#F1F0C3', span: 'xl:col-span-7' },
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
    { href: '#purpose', label: t('nsTabPurpose') },
    { href: '#faq', label: t('nsTabFaq') },
  ] as const;

  const pill = 'rounded-pill border border-stroke-subtle bg-surface/95 shadow-elev-2 backdrop-blur';

  return (
    <div className="relative min-h-screen overflow-x-clip bg-canvas">
      {/* Soft glow behind the top of the page, in the brand blue and sun yellow. */}
      <div
        aria-hidden="true"
        className="px-hero pointer-events-none absolute inset-x-0 top-0 h-[44rem]"
        style={{
          ...parallax(180),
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
        {/* The first screen fills the window: the headline and search sit in the free space,
            so "View all categories" ends up at the bottom edge. */}
        <div className="flex min-h-[calc(100svh-3.5rem)] flex-col">
        {/* ------------------------------------------------------- hero */}
        <section id="search" className="flex flex-1 scroll-mt-24 flex-col justify-center px-4 py-8 text-center md:px-5">
          <div className="px-hero-copy mx-auto w-full max-w-4xl">
            <h1 className="hero-in type-display-sm text-text-primary lg:type-display-lg">{t('nsHeroTitle')}</h1>
            <p style={heroDelay(90)} className="hero-in type-body-lg mx-auto mt-[clamp(0.5rem,1.5vh,1.25rem)] max-w-text text-text-secondary">{t('nsHeroSub')}</p>

            <form
              action={`/${locale}/opportunities`}
              method="get"
              role="search"
              style={heroDelay(180)}
              className={`hero-in mx-auto mt-[clamp(1rem,3.5vh,2.5rem)] flex max-w-2xl items-center gap-2 p-2 ps-5 ${pill}`}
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
          </div>
        </section>

        {/* -------------------------------------------- topic cards (4 + 3) */}
        <section id="programmes" aria-labelledby="browse-title" className="scroll-mt-24 pb-10">
          <div style={heroDelay(280)} className="hero-in mx-auto max-w-[110rem]">
            <h2 id="browse-title" className="sr-only">{t('nsBrowseTitle')}</h2>

            <TopicMarquee
              labels={{ pause: t('nsPause'), play: t('nsPlay') }}
              footer={
                <Link
                  href="/opportunities"
                  className={`inline-flex min-h-12 items-center gap-2 rounded-pill bg-surface-brand px-7 type-label-lg text-text-on-brand shadow-elev-2 hover:opacity-90 ${RING}`}
                >
                  {t('nsViewAllCats')}
                  <ArrowUpRight size={20} className="icon" aria-hidden="true" />
                </Link>
              }
            >
              {CARDS.map(({ key, icon: Icon, color, label, desc }) => (
                <li key={key} className="w-72 shrink-0">
                  <Link
                    href={{ pathname: '/opportunities', query: { category: key } }}
                    className={`group relative flex h-full flex-col rounded-2xl border border-stroke-subtle bg-surface p-2.5 shadow-elev-1 transition-shadow duration-moderate hover:shadow-elev-4 ${RING}`}
                  >
                    {/* The photo area shrinks with the window height so every card fits on first load. */}
                    <span className="relative block h-44 overflow-hidden rounded-xl bg-ramp-neutral-200 xl:h-[clamp(8rem,24vh,15rem)]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={`/landing/topics/${key}.webp`}
                        alt=""
                        width={720}
                        height={900}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover object-[50%_35%] transition-transform duration-[600ms] group-hover:scale-105 motion-reduce:transition-none"
                      />
                      <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
                      <span className="absolute start-2.5 top-2.5 flex h-9 w-9 items-center justify-center rounded-full bg-surface shadow-elev-2">
                        <Icon size={20} className="icon" style={{ color }} aria-hidden="true" />
                      </span>
                      <span className="absolute bottom-2.5 start-2.5 rounded-pill bg-surface/90 px-3 py-1 type-label-md tabular text-text-primary shadow-elev-1">
                        {t('catCount', { n: categoryCounts[key] ?? 0 })}
                      </span>
                    </span>
                    <span className="block px-2 pb-2 pe-14 pt-3">
                      <span className="block type-heading-sm text-text-primary">{bn ? label.bn : label.en}</span>
                      <span className="mt-0.5 block type-body-md text-text-secondary clamp-2">{t(desc)}</span>
                    </span>
                    <span
                      aria-hidden="true"
                      className="absolute bottom-3 end-3 flex h-10 w-10 items-center justify-center rounded-full border border-stroke-default text-text-secondary transition-colors duration-moderate group-hover:border-transparent group-hover:bg-surface-brand group-hover:text-text-on-brand"
                    >
                      <ArrowUpRight size={20} className="icon" />
                    </span>
                  </Link>
                </li>
              ))}
            </TopicMarquee>
          </div>
        </section>
        </div>

        {/* ------------------------------------------------ life events */}
        <section
          id="life-events"
          aria-labelledby="life-title"
          className="relative isolate scroll-mt-24 overflow-hidden bg-surface-brand px-4 py-16 text-white md:px-5 lg:py-24"
        >
          {/* The glow sits on its own layer so it can drift behind the cards. */}
          <div
            aria-hidden="true"
            className="px-view pointer-events-none absolute -inset-y-24 inset-x-0 -z-10"
            style={{
              ...parallax(70),
              backgroundImage:
                'radial-gradient(48rem 26rem at 8% 12%, rgb(102 163 191 / 0.35), transparent 70%), radial-gradient(40rem 24rem at 92% 90%, rgb(246 251 122 / 0.14), transparent 70%)',
            }}
          />
          <div className="mx-auto max-w-content">
            <div className="reveal text-center">
              <h2 id="life-title" className="type-display-sm lg:type-display-lg">{t('nsLifeTitle')}</h2>
              <p className="type-body-lg mx-auto mt-4 max-w-3xl text-white/85">{t('nsLifeBody')}</p>
            </div>

            <ul className="mt-12 grid grid-cols-1 gap-5 lg:grid-cols-2 xl:grid-cols-4">
              {FEATURED_EVENTS.map(({ code, icon: Icon }, i) => {
                const event = events.find((e) => e.code === code);
                if (!event) return null;
                return (
                  <li key={code} style={revealDelay(i, 90)} className="reveal">
                    <Link
                      href={{ pathname: '/opportunities', query: { lifeEvent: code } }}
                      className={`group relative flex aspect-[4/3.6] flex-col justify-between rounded-2xl border border-white/15 bg-black/25 p-5 transition-colors duration-moderate hover:bg-black/35 ${RING}`}
                    >
                      <span
                        aria-hidden="true"
                        className="absolute end-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-black/55 text-white transition-colors duration-moderate group-hover:bg-accent-sun group-hover:text-ramp-neutral-900"
                      >
                        <ArrowUpRight size={20} className="icon" />
                      </span>
                      <span style={parallax(-16)} className="px-view flex flex-1 items-center justify-center">
                        <Icon size={96} strokeWidth={1.25} className="icon text-white/90" aria-hidden="true" />
                      </span>
                      <span className="block type-heading-sm">{bn ? event.labelBn : event.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="reveal mt-10 text-center">
              <p className="type-label-lg text-white/80">{t('nsLifeMore')}</p>
              <ul className="mt-4 flex flex-wrap justify-center gap-2">
                {events
                  .filter((e) => !FEATURED_EVENTS.some((f) => f.code === e.code))
                  .map((event) => (
                    <li key={event.code}>
                      <Link
                        href={{ pathname: '/opportunities', query: { lifeEvent: event.code } }}
                        className={`inline-flex min-h-11 items-center rounded-pill border border-white/30 bg-white/10 px-4 type-label-md hover:bg-accent-sun hover:text-ramp-neutral-900 ${RING}`}
                      >
                        {bn ? event.labelBn : event.label}
                      </Link>
                    </li>
                  ))}
              </ul>
            </div>
          </div>
        </section>

        {/* ----------------------------------------------------- purpose */}
        <section id="purpose" aria-labelledby="purpose-title" className="scroll-mt-24 px-4 py-16 md:px-5 lg:py-24">
          <div className="mx-auto max-w-content">
            <h2 id="purpose-title" className="reveal type-display-sm text-center text-text-primary lg:type-display-lg">
              {t('nsPurposeTitle')}
            </h2>
            <ul className="mt-12 grid grid-cols-1 gap-5 xl:grid-cols-12">
              {PURPOSE.map(({ n, icon: Icon, bg, span }, i) => (
                <li key={n} className={`reveal overflow-hidden rounded-2xl p-8 text-ramp-neutral-900 ${span}`} style={{ backgroundColor: bg, ...revealDelay(i, 90) }}>
                  <Icon size={52} style={parallax(-12)} strokeWidth={1.4} className="px-view icon text-surface-brand" aria-hidden="true" />
                  <h3 className="type-heading-md mt-8">{t(`purpose${n}Title`)}</h3>
                  <p className="type-body-lg mt-3 max-w-xl text-ramp-neutral-700">{t(`purpose${n}Body`)}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* --------------------------------------------------------- FAQ */}
        <section id="faq" aria-labelledby="faq-title" className="scroll-mt-24 px-4 pb-16 md:px-5 lg:pb-24">
          <div className="mx-auto max-w-4xl">
            <h2 id="faq-title" className="reveal type-display-sm text-center text-text-primary lg:type-display-lg">{t('faqTitle')}</h2>
            <div className="mt-10 border-t border-stroke-subtle">
              {[1, 2, 3, 4].map((n) => (
                <details key={n} style={revealDelay(n - 1, 70)} className="reveal group border-b border-stroke-subtle">
                  <summary className={`flex min-h-20 cursor-pointer list-none items-center justify-between gap-4 py-4 type-heading-sm text-text-primary ${RING}`}>
                    <span className="min-w-0 flex-1">{t(`faq${n}Q`)}</span>
                    <span
                      aria-hidden="true"
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface shadow-elev-1 transition-transform duration-moderate group-open:rotate-180"
                    >
                      <ChevronDown size={22} className="icon text-text-secondary" />
                    </span>
                  </summary>
                  <p className="type-body-lg pb-6 pe-16 text-text-secondary">{t(`faq${n}A`)}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ------------------------------------------------- sign-in band */}
        {!session ? (
          <section className="px-4 pb-16 md:px-5">
            <div className="reveal reveal-scale mx-auto flex max-w-content flex-col items-center gap-5 rounded-2xl bg-surface-brand px-6 py-12 text-center text-white md:px-12">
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
      <RevealObserver />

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
