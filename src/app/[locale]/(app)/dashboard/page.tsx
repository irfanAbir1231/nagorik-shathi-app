import { cache, Suspense } from 'react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { redirect } from 'next/navigation';
import { desc, eq, and, gte, asc } from 'drizzle-orm';
import {
  MessageCircle, GraduationCap, HeartPulse, HandHeart, Briefcase, MapPin, ArrowRight, CircleCheck, Search, LayoutGrid,
} from 'lucide-react';
import { db } from '@/lib/db/client';
import { conversations, timelineEvents, opportunities, actionPlanTasks, actionPlans } from '@/lib/db/schema';
import { getSession } from '@/lib/http/session';
import { getFullSessionOnce as getFullSession } from '@/lib/http/session-cache';
import { listOpportunities } from '@/modules/opportunities/opportunity.service';
import { listSaved, savedCounts, syncTimelineDeadlines } from '@/modules/citizen/citizen.service';
import { SHOW_NEARBY, SHOW_PROTOTYPE_FEATURES } from '@/lib/config/features';
import { listMyIssues } from '@/modules/issues/issue.service';
import { toEligibilityProfile, profileCompleteness, suggestNextFields } from '@/modules/eligibility/profile-mapper';
import { fieldLabel } from '@/modules/eligibility/engine';
import { Link } from '@/i18n/navigation';
import { Card, Section } from '@/components/primitives/Card';
import { EmptyState } from '@/components/primitives/States';
import { ConfidenceMeter, Badge } from '@/components/primitives/Chip';
import { Num } from '@/components/primitives/Money';
import { OpportunityListClient } from '@/components/opportunity/OpportunityListClient';
import { ContentSkeleton } from '@/components/layout/ContentSkeleton';
import { RevealObserver } from '@/components/motion/RevealObserver';
import { parallax, revealDelay } from '@/components/motion/reveal';
import { formatDate, formatRelativeDay, startOfDay } from '@/lib/format/dates';

/**
 * Dashboard — PRD §60.
 *
 * Widget order is by decision value, not by the PRD's listing order: what needs
 * action today comes first, then what the citizen can newly get, then their own
 * saved items. A dashboard whose first screenful is statistics wastes the one
 * moment a low-bandwidth user is definitely paying attention.
 */

/**
 * Everything the dashboard reads from the database, once per request. The
 * "next step" panel and the lower sections both ask for it; `cache` makes that
 * one set of queries, and lets each part stream in on its own.
 */
const loadDashboardData = cache(async () => {
  const session = await getFullSession();
  if (!session) return null;

  const profile = toEligibilityProfile({ user: session.user, profile: session.profile });
  const completeness = profileCompleteness(profile);

  const today = startOfDay(new Date());

  // Runs alongside the reads below instead of before them; if it added a deadline,
  // the upcoming list is read again so this load still shows it.
  const upcomingQuery = () =>
    db
      .select({ event: timelineEvents, opportunitySlug: opportunities.slug })
      .from(timelineEvents)
      .leftJoin(opportunities, eq(timelineEvents.opportunityId, opportunities.id))
      .where(
        and(
          eq(timelineEvents.userId, session.userId),
          eq(timelineEvents.completed, false),
          gte(timelineEvents.eventDate, today),
        ),
      )
      .orderBy(asc(timelineEvents.eventDate))
      .limit(5);

  const [recommended, saved, counts, upcomingFirst, recentConversation, todayTasks, myIssues, synced] = await Promise.all([
    listOpportunities({
      profile,
      userId: session.userId,
      filters: { limit: 4, outcomes: ['eligible', 'partially_eligible'] },
      detectedLifeEvents: (session.profile?.lifeEvents ?? []).map((e) => e.event),
      interests: session.profile?.interests ?? [],
    }),
    listSaved(session.userId),
    savedCounts(session.userId),
    upcomingQuery(),
    db
      .select()
      .from(conversations)
      .where(eq(conversations.userId, session.userId))
      .orderBy(desc(conversations.lastMessageAt))
      .limit(1),
    db
      .select({ task: actionPlanTasks, planTitle: actionPlans.title, planTitleBn: actionPlans.titleBn })
      .from(actionPlanTasks)
      .innerJoin(actionPlans, eq(actionPlanTasks.planId, actionPlans.id))
      .where(
        and(
          eq(actionPlans.userId, session.userId),
          eq(actionPlanTasks.status, 'pending'),
          gte(actionPlanTasks.dueDate, today),
        ),
      )
      .orderBy(asc(actionPlanTasks.dueDate))
      .limit(5),
    listMyIssues(session.userId, 3),
    syncTimelineDeadlines(session.userId),
  ]);
  const upcoming = synced > 0 ? await upcomingQuery() : upcomingFirst;

  const suggested = suggestNextFields(profile, 1)[0];
  return { session, profile, completeness, today, suggested, recommended, saved, counts, upcoming, recentConversation, todayTasks };
});

async function dashboardView(locale: string) {
  const d = await loadDashboardData();
  if (!d) redirect(`/${locale}/login`);
  const { completeness, today, suggested, upcoming, todayTasks } = d;
  const t = await getTranslations('dashboard');
  const tc = await getTranslations('common');
  const bn = locale === 'bn';

  const dayCount = (date: Date) => Math.round((startOfDay(date).getTime() - today.getTime()) / 86_400_000);
  /** Timeline titles arrive as "Deadline: X"; the section is already "Upcoming deadlines". */
  const cleanTitle = (title: string) => title.replace(/^\s*(Deadline|সময়সীমা|আবেদনের শেষ তারিখ)\s*[:：]\s*/i, '');
  const dateParts = (date: Date) => ({
    day: new Intl.DateTimeFormat(bn ? 'bn-BD' : 'en-GB', { day: 'numeric' }).format(date),
    month: new Intl.DateTimeFormat(bn ? 'bn-BD' : 'en-GB', { month: 'short' }).format(date),
  });

  const nearest = upcoming[0];
  const nextTask = todayTasks[0];

  /** Which panel to show as "your next step": a pure presentation choice over existing data. */
  const next:
    | { kind: 'task'; title: string; body: string; href: string; cta: string }
    | { kind: 'deadline'; title: string; body: string; href: string; cta: string }
    | { kind: 'profile'; title: string; body: string; href: string; cta: string }
    | { kind: 'ask'; title: string; body: string; href: string; cta: string } = nextTask
    ? {
        kind: 'task',
        title: t('nextTask'),
        body: bn ? nextTask.task.titleBn : nextTask.task.title,
        href: '/saved',
        cta: t('nextTaskCta'),
      }
    : nearest
      ? {
          kind: 'deadline',
          title: t('nextDeadline'),
          body: cleanTitle(bn ? nearest.event.titleBn : nearest.event.title),
          href: nearest.opportunitySlug ? `/opportunities/${nearest.opportunitySlug}` : '/timeline',
          cta: t('nextDeadlineCta'),
        }
      : completeness < 80 && suggested
        ? {
            kind: 'profile',
            title: t('nextProfile'),
            body: t('profileMeterBody'),
            href: '/profile',
            cta: bn ? `আপনার ${fieldLabel(suggested).bn} জানান` : `Tell us your ${fieldLabel(suggested).en}`,
          }
        : { kind: 'ask', title: t('nextAsk'), body: t('nextAskBody'), href: '/chat', cta: t('startChat') };

  return { d, t, tc, bn, dayCount, cleanTitle, dateParts, next };
}

async function DashboardAside({ locale }: { locale: string }) {
  const { t, next } = await dashboardView(locale);
  return (
        <aside aria-label={t('nextStep')} className="hero-in bg-hero relative overflow-hidden rounded-xl p-6 text-white shadow-elev-3 md:p-8">
          <div aria-hidden="true" style={parallax(-40)} className="px-view absolute -end-12 -top-16 h-48 w-48 rounded-full bg-white/10" />
          <div className="relative flex h-full flex-col justify-between gap-6">
            <div>
              <p className="inline-flex rounded-pill bg-white/15 px-3 py-1 type-label-md text-accent-sun">{t('nextStep')}</p>
              <h2 className="type-heading-lg mt-4">{next.title}</h2>
              <p className="type-body-lg mt-2 text-white/90 clamp-3">{next.body}</p>
            </div>
            <Link
              href={next.href}
              className="inline-flex min-h-14 w-fit items-center gap-2 rounded-pill bg-accent-sun px-6 type-label-lg text-ramp-neutral-900 hover:bg-accent-lime focus-visible:outline-3 focus-visible:outline-white focus-visible:outline-offset-2"
            >
              {next.cta}
              <ArrowRight size={20} className="icon rtl:rotate-180" aria-hidden="true" />
            </Link>
          </div>
        </aside>
  );
}

async function DashboardBody({ locale }: { locale: string }) {
  const { d, t, tc, bn, dayCount, cleanTitle, dateParts } = await dashboardView(locale);
  const { recommended, saved, counts, upcoming, recentConversation, completeness, suggested } = d;
  return (
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-10 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] xl:gap-12">
        <section aria-labelledby="reco-title" className="reveal min-w-0">
          <div className="flex items-baseline justify-between gap-3">
            <h2 id="reco-title" className="type-heading-lg text-text-primary">{t('recommendedTitle')}</h2>
            <Link href="/opportunities" className="type-label-lg text-text-link underline">{tc('viewAll')}</Link>
          </div>
          <div className="mt-5">
            {recommended.items.length === 0 ? (
              <EmptyState
                title={t('recommendedEmpty')}
                action={
                  <Link
                    href="/chat"
                    className="inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-pill bg-surface-brand px-6 type-label-lg text-text-on-brand hover:opacity-90"
                  >
                    {t('startChat')}
                  </Link>
                }
              />
            ) : (
              <OpportunityListClient
                dense
                initialItems={recommended.items.map((item) => ({
                  id: item.opportunity.id,
                  slug: item.opportunity.slug,
                  title: item.opportunity.title,
                  titleBn: item.opportunity.titleBn,
                  summary: item.opportunity.summary,
                  summaryBn: item.opportunity.summaryBn,
                  category: item.opportunity.category,
                  benefitAmount: item.opportunity.benefitAmount,
                  benefitPeriod: item.opportunity.benefitPeriod,
                  deadline: item.opportunity.deadline ? item.opportunity.deadline.toISOString() : null,
                  verificationStatus: item.opportunity.verificationStatus,
                  organization: { name: item.organization.name, nameBn: item.organization.nameBn },
                  eligibility: {
                    outcome: item.evaluation.outcome,
                    topReason: item.evaluation.matched[0]?.reason ?? null,
                    topBlocker: item.evaluation.failed[0]?.reason ?? null,
                    missingFields: item.evaluation.missingFields,
                  },
                  confidence: { score: item.confidence.score, band: item.confidence.band },
                  saved: item.saved,
                }))}
              />
            )}
          </div>
        </section>

        <div style={revealDelay(1, 120)} className="reveal flex min-w-0 flex-col gap-8">
          {/* Upcoming deadlines */}
          <section aria-labelledby="deadlines-title">
            <div className="flex items-baseline justify-between gap-3">
              <h2 id="deadlines-title" className="type-heading-md text-text-primary">{t('upcomingTitle')}</h2>
              <Link href="/timeline" className="type-label-lg text-text-link underline">{tc('viewAll')}</Link>
            </div>
            {upcoming.length === 0 ? (
              <p className="type-body-lg mt-4 rounded-lg border border-stroke-subtle bg-surface p-4 text-text-secondary">{t('caughtUp')}</p>
            ) : (
              <ul className="mt-4 divide-y divide-stroke-subtle overflow-hidden rounded-xl border border-stroke-subtle bg-surface">
                {upcoming.map(({ event, opportunitySlug }) => {
                  const days = dayCount(event.eventDate);
                  const parts = dateParts(event.eventDate);
                  const title = cleanTitle(bn ? event.titleBn : event.title);
                  const urgent = days <= 7;
                  const row = (
                    <>
                      <span
                        aria-hidden="true"
                        className={`flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-lg tabular ${urgent ? 'bg-ramp-error-100 text-ramp-error-700' : 'bg-surface-brand-subtle text-text-brand'}`}
                      >
                        <span className="type-heading-sm leading-none">{parts.day}</span>
                        <span className="type-caption mt-0.5 leading-none">{parts.month}</span>
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="type-body-lg block text-text-primary clamp-2">{title}</span>
                        <span className={`type-label-md block ${urgent ? 'text-text-warning' : 'text-text-secondary'}`}>
                          {days <= 0 ? t('dueToday') : days === 1 ? t('dueTomorrow') : t('dueInDays', { n: days })}
                        </span>
                      </span>
                    </>
                  );
                  return (
                    <li key={event.id}>
                      {opportunitySlug ? (
                        <Link
                          href={`/opportunities/${opportunitySlug}`}
                          className="flex items-center gap-4 p-4 hover:bg-surface-brand-subtle focus-visible:outline-3 focus-visible:outline-stroke-focus focus-visible:outline-offset-[-3px]"
                        >
                          {row}
                        </Link>
                      ) : (
                        <div className="flex items-center gap-4 p-4">{row}</div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* Profile completeness */}
          {completeness < 80 ? (
            <section aria-labelledby="profile-title" className="rounded-xl border border-accent-sun bg-accent-sun/20 p-5">
              <h2 id="profile-title" className="sr-only">{t('profileMeterTitle')}</h2>
              <ConfidenceMeter
                value={completeness}
                label={t('profileMeterTitle')}
                bandLabel={completeness >= 60 ? (bn ? 'ভালো' : 'Good') : bn ? 'আরও দরকার' : 'Needs more'}
              />
              <p className="type-body-md mt-3 text-text-secondary">{t('profileMeterBody')}</p>
              {suggested ? (
                <Link
                  href="/profile"
                  className="mt-4 inline-flex min-h-12 items-center gap-2 rounded-pill bg-surface-brand px-5 type-label-lg text-text-on-brand hover:opacity-90 focus-visible:outline-3 focus-visible:outline-stroke-focus focus-visible:outline-offset-2"
                >
                  {bn ? `আপনার ${fieldLabel(suggested).bn} জানান` : `Tell us your ${fieldLabel(suggested).en}`}
                  <ArrowRight size={18} className="icon rtl:rotate-180" aria-hidden="true" />
                </Link>
              ) : null}
            </section>
          ) : null}

          {/* Saved */}
          <section aria-labelledby="saved-title">
            <div className="flex items-baseline justify-between gap-3">
              <h2 id="saved-title" className="type-heading-md text-text-primary">{t('savedTitle')}</h2>
              <Link href="/saved" className="type-label-lg text-text-link underline">{tc('viewAll')}</Link>
            </div>
            {saved.length === 0 ? (
              <p className="type-body-lg mt-4 rounded-lg border border-stroke-subtle bg-surface p-4 text-text-secondary">{t('savedNone')}</p>
            ) : (
              <div className="mt-4 flex flex-wrap gap-2">
                {Object.entries(counts).map(([status, n]) => (
                  <Badge key={status} tone={status === 'applied' || status === 'approved' ? 'success' : 'neutral'}>
                    {status.replace(/_/g, ' ')} · <Num value={n} />
                  </Badge>
                ))}
              </div>
            )}
          </section>

          {/* Latest conversation */}
          {recentConversation[0] ? (
            <section aria-labelledby="chat-title">
              <h2 id="chat-title" className="type-heading-md text-text-primary">{t('recentChatTitle')}</h2>
              <Link
                href={`/chat?c=${recentConversation[0].id}`}
                className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-stroke-subtle bg-surface p-4 hover:border-stroke-brand focus-visible:outline-3 focus-visible:outline-stroke-focus focus-visible:outline-offset-2"
              >
                <span className="type-body-lg min-w-0 text-text-primary clamp-2">
                  {recentConversation[0].title ?? recentConversation[0].summary ?? ''}
                </span>
                <ArrowRight size={20} className="icon shrink-0 rtl:rotate-180" aria-hidden="true" />
              </Link>
            </section>
          ) : null}
        </div>
      </div>
  );
}

/**
 * The greeting, the search bar and the topic shortcuts need nothing from the
 * database, so they are drawn at once; the "next step" panel and everything
 * below it stream in behind placeholders.
 */
export default async function DashboardPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  const token = await getSession();
  if (!token) redirect(`/${locale}/login`);

  const t = await getTranslations('dashboard');
  const tc = await getTranslations('common');

  const hour = new Date().getHours();
  const greeting = hour < 12 ? t('greetingMorning') : hour < 17 ? t('greetingAfternoon') : t('greetingEvening');
  const firstName = token.name.trim().split(/\s+/)[0] ?? token.name;

  // Same category colours as the public Nagorik Shathi page.
  const quickActions: readonly {
    href: string;
    label: string;
    icon: typeof MessageCircle;
    color: string;
    primary?: boolean;
  }[] = [
    { href: '/chat', label: t('startChat'), icon: MessageCircle, color: '#214A75', primary: true },
    { href: '/opportunities?category=scholarship', label: t('findScholarships'), icon: GraduationCap, color: '#3F6FD8' },
    { href: '/opportunities?category=healthcare', label: t('findHealthcare'), icon: HeartPulse, color: '#D9485F' },
    { href: '/opportunities?category=social_welfare', label: t('findBenefits'), icon: HandHeart, color: '#C2185B' },
    { href: '/opportunities?category=employment', label: t('findJobs'), icon: Briefcase, color: '#00838F' },
    ...(SHOW_NEARBY
      ? [{ href: '/nearby', label: t('findNearby'), icon: MapPin, color: '#E07A1F' }]
      : [{ href: '/opportunities', label: tc('viewAll'), icon: LayoutGrid, color: '#6B4FBB' }]),
  ];

  return (
    <div className="flex flex-col gap-12">
      {/* ------------------------------------------------------------ intro */}
      <section aria-labelledby="home-title" className="grid grid-cols-[minmax(0,1fr)] items-stretch gap-6 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] xl:gap-10">
        <div className="hero-in flex flex-col justify-center">
          <p className="type-label-lg text-text-brand">{t('yourHome')}</p>
          <h1 id="home-title" className="type-display-sm mt-2 text-text-primary lg:type-display-lg">
            {greeting}, {firstName}
          </h1>
          <p className="type-body-lg mt-3 max-w-text text-text-secondary">{t('heroPrompt')}</p>
          <form
            action={`/${locale}/opportunities`}
            method="get"
            role="search"
            className="mt-6 flex max-w-xl items-center gap-2 rounded-pill border-1.5 border-stroke bg-surface p-1.5 focus-within:border-stroke-focus"
          >
            <label htmlFor="dash-search" className="sr-only">{t('searchLabel')}</label>
            <Search size={22} className="icon ms-3 shrink-0 text-text-secondary" aria-hidden="true" />
            <input
              id="dash-search"
              name="q"
              type="search"
              placeholder={t('searchPlaceholder')}
              className="type-body-lg min-h-12 min-w-0 flex-1 bg-transparent px-1 text-text-primary placeholder:text-text-secondary focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex min-h-12 shrink-0 items-center rounded-pill bg-surface-brand px-6 type-label-lg text-text-on-brand hover:opacity-90 focus-visible:outline-3 focus-visible:outline-stroke-focus focus-visible:outline-offset-2"
            >
              {t('searchButton')}
            </button>
          </form>
        </div>

        {/* Your next step */}
        <Suspense fallback={<div aria-hidden="true" className="min-h-64 rounded-xl bg-ramp-neutral-200 motion-safe:animate-pulse" />}>
          <DashboardAside locale={locale} />
        </Suspense>
      </section>

      {/* ------------------------------------------------ explore by topic */}
      <section aria-labelledby="topics-title">
        <h2 id="topics-title" className="reveal type-heading-lg text-text-primary">{t('exploreTitle')}</h2>
        <ul className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
          {quickActions.map((action, i) => {
            const Icon = action.icon;
            return (
              <li key={action.href} style={revealDelay(i, 60)} className="reveal">
                <Link
                  href={action.href}
                  className="group flex h-full min-h-28 flex-col items-start gap-3 rounded-xl border border-stroke-subtle bg-surface p-4 hover:border-stroke-brand hover:shadow-elev-2 focus-visible:outline-3 focus-visible:outline-stroke-focus focus-visible:outline-offset-2"
                >
                  <span
                    aria-hidden="true"
                    style={{ backgroundColor: action.color }}
                    className="flex h-12 w-12 items-center justify-center rounded-lg text-white"
                  >
                    <Icon size={26} className="icon" />
                  </span>
                  <span className="type-label-lg text-text-primary">{action.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <Suspense fallback={<ContentSkeleton rows={3} />}>
        <DashboardBody locale={locale} />
      </Suspense>
      <RevealObserver />
    </div>
  );
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'nav' });
  return { title: t('dashboard') };
}

export const dynamic = 'force-dynamic';
