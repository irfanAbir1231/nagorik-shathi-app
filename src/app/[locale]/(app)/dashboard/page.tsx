import { getTranslations, setRequestLocale } from 'next-intl/server';
import { redirect } from 'next/navigation';
import { desc, eq, and, gte, asc } from 'drizzle-orm';
import {
  MessageCircle, GraduationCap, HeartPulse, HandHeart, Briefcase, MapPin, ArrowRight, CircleCheck, Search, LayoutGrid,
} from 'lucide-react';
import { db } from '@/lib/db/client';
import { conversations, timelineEvents, opportunities, actionPlanTasks, actionPlans } from '@/lib/db/schema';
import { getFullSession } from '@/lib/http/session';
import { listOpportunities } from '@/modules/opportunities/opportunity.service';
import { listSaved, savedCounts, syncTimelineDeadlines } from '@/modules/citizen/citizen.service';
import { SHOW_PROTOTYPE_FEATURES } from '@/lib/config/features';
import { listMyIssues } from '@/modules/issues/issue.service';
import { toEligibilityProfile, profileCompleteness, suggestNextFields } from '@/modules/eligibility/profile-mapper';
import { fieldLabel } from '@/modules/eligibility/engine';
import { Link } from '@/i18n/navigation';
import { Card, Section } from '@/components/primitives/Card';
import { EmptyState } from '@/components/primitives/States';
import { ConfidenceMeter, Badge } from '@/components/primitives/Chip';
import { Num } from '@/components/primitives/Money';
import { OpportunityListClient } from '@/components/opportunity/OpportunityListClient';
import { formatDate, formatRelativeDay, startOfDay } from '@/lib/format/dates';

/**
 * Dashboard — PRD §60.
 *
 * Widget order is by decision value, not by the PRD's listing order: what needs
 * action today comes first, then what the citizen can newly get, then their own
 * saved items. A dashboard whose first screenful is statistics wastes the one
 * moment a low-bandwidth user is definitely paying attention.
 */
export default async function DashboardPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const bn = locale === 'bn';

  const session = await getFullSession();
  if (!session) redirect(`/${locale}/login`);

  const t = await getTranslations('dashboard');
  const tc = await getTranslations('common');
  const tp = await getTranslations('plan');

  const profile = toEligibilityProfile({ user: session.user, profile: session.profile });
  const completeness = profileCompleteness(profile);

  await syncTimelineDeadlines(session.userId);

  const today = startOfDay(new Date());

  const [recommended, saved, counts, upcoming, recentConversation, todayTasks, myIssues] = await Promise.all([
    listOpportunities({
      profile,
      userId: session.userId,
      filters: { limit: 4, outcomes: ['eligible', 'partially_eligible'] },
      detectedLifeEvents: (session.profile?.lifeEvents ?? []).map((e) => e.event),
      interests: session.profile?.interests ?? [],
    }),
    listSaved(session.userId),
    savedCounts(session.userId),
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
      .limit(5),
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
  ]);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? t('greetingMorning') : hour < 17 ? t('greetingAfternoon') : t('greetingEvening');
  const suggested = suggestNextFields(profile, 1)[0];
  const ti = await getTranslations('issues');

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
    ...(SHOW_PROTOTYPE_FEATURES
      ? [{ href: '/nearby', label: t('findNearby'), icon: MapPin, color: '#E07A1F' }]
      : [{ href: '/opportunities', label: tc('viewAll'), icon: LayoutGrid, color: '#6B4FBB' }]),
  ];

  const loc = locale as 'bn' | 'en';
  const dayCount = (date: Date) => Math.round((startOfDay(date).getTime() - today.getTime()) / 86_400_000);
  /** Timeline titles arrive as "Deadline: X"; the section is already "Upcoming deadlines". */
  const cleanTitle = (title: string) => title.replace(/^\s*(Deadline|সময়সীমা|আবেদনের শেষ তারিখ)\s*[:：]\s*/i, '');
  const dateParts = (date: Date) => ({
    day: new Intl.DateTimeFormat(bn ? 'bn-BD' : 'en-GB', { day: 'numeric' }).format(date),
    month: new Intl.DateTimeFormat(bn ? 'bn-BD' : 'en-GB', { month: 'short' }).format(date),
  });

  return (
    <div className="flex flex-col gap-8">
      {/* ------------------------------------------------------------ hero */}
      <header className="bg-hero relative overflow-hidden rounded-xl px-5 py-7 shadow-elev-3 md:px-8 md:py-9">
        <div aria-hidden="true" className="absolute -end-16 -top-20 h-64 w-64 rounded-full bg-white/10" />
        <div aria-hidden="true" className="absolute -bottom-24 end-24 h-56 w-56 rounded-full bg-accent-sun/15" />
        <div className="relative">
          <p className="type-body-lg text-white/85">{greeting}</p>
          <h1 className="type-display-sm mt-1 text-white">{session.user.name}</h1>
          <p className="type-heading-sm mt-3 max-w-text text-white/90">{t('heroPrompt')}</p>
          <form action={`/${locale}/opportunities`} method="get" role="search" className="mt-5 flex max-w-xl items-center gap-2 rounded-pill bg-surface p-1.5 shadow-elev-3">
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
              className="inline-flex min-h-12 shrink-0 items-center rounded-pill bg-accent-sun px-5 type-label-lg text-ramp-neutral-900 hover:bg-accent-lime focus-visible:outline-3 focus-visible:outline-stroke-focus focus-visible:outline-offset-2"
            >
              {t('searchButton')}
            </button>
          </form>
        </div>
      </header>

      {/* ------------------------------------------------- quick actions */}
      <Section title={t('quickActions')}>
        <ul className="grid grid-cols-2 gap-3 lg:grid-cols-3">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <li key={action.href}>
                <Link
                  href={action.href}
                  style={action.primary ? undefined : { backgroundColor: `${action.color}1A` }}
                  className={
                    action.primary
                      ? 'bg-hero group flex min-h-32 flex-col justify-between gap-3 rounded-xl p-4 type-label-lg text-white shadow-elev-3 hover:brightness-110 focus-visible:outline-3 focus-visible:outline-stroke-focus focus-visible:outline-offset-2'
                      : 'group flex min-h-32 flex-col justify-between gap-3 rounded-xl p-4 type-label-lg text-text-primary hover:brightness-95 focus-visible:outline-3 focus-visible:outline-stroke-focus focus-visible:outline-offset-2'
                  }
                >
                  <span className="flex items-start justify-between">
                    <span
                      aria-hidden="true"
                      style={action.primary ? undefined : { backgroundColor: action.color }}
                      className={
                        action.primary
                          ? 'flex h-12 w-12 items-center justify-center rounded-pill bg-accent-sun text-ramp-neutral-900'
                          : 'flex h-12 w-12 items-center justify-center rounded-pill text-white'
                      }
                    >
                      <Icon size={26} className="icon" />
                    </span>
                    <ArrowRight size={20} className="icon opacity-70 transition-transform duration-fast group-hover:translate-x-0.5 rtl:rotate-180" aria-hidden="true" />
                  </span>
                  <span>{action.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </Section>

      {/* --------------------------------------------- profile completeness */}
      {completeness < 80 ? (
        <Card padding="default" className="flex flex-col gap-4 !border-accent-sun !bg-accent-sun/20 md:flex-row md:items-center md:gap-6">
          <div className="flex min-w-0 flex-1 flex-col gap-3">
            <ConfidenceMeter
              value={completeness}
              label={t('profileMeterTitle')}
              bandLabel={completeness >= 60 ? (bn ? 'ভালো' : 'Good') : bn ? 'আরও দরকার' : 'Needs more'}
            />
            <p className="type-body-md text-text-secondary measure">{t('profileMeterBody')}</p>
          </div>
          {suggested ? (
            <Link
              href="/profile"
              className="inline-flex min-h-14 shrink-0 items-center justify-center gap-2 rounded-pill bg-surface-brand px-6 type-label-lg text-text-on-brand hover:opacity-90 focus-visible:outline-3 focus-visible:outline-stroke-focus focus-visible:outline-offset-2"
            >
              {bn
                ? `আপনার ${fieldLabel(suggested).bn} জানান`
                : `Tell us your ${fieldLabel(suggested).en}`}
              <ArrowRight size={20} className="icon" aria-hidden="true" />
            </Link>
          ) : null}
        </Card>
      ) : null}

      {/* -------------------------------------------------- today's tasks */}
      {todayTasks.length > 0 ? (
        <Section title={t('tasksDueToday')} action={<Link href="/saved" className="type-label-lg text-text-link underline">{tc('viewAll')}</Link>}>
          <ul className="flex flex-col gap-2">
            {todayTasks.map(({ task, planTitle, planTitleBn }) => (
              <li key={task.id}>
                <Card padding="compact" className="flex items-center gap-3">
                  <CircleCheck size={24} className="icon shrink-0 text-ramp-neutral-400" aria-hidden="true" />
                  <span className="min-w-0 flex-1">
                    <span className="type-body-lg block text-text-primary">
                      {bn ? task.titleBn : task.title}
                    </span>
                    <span className="type-body-md block text-text-secondary clamp-2">
                      {bn ? planTitleBn : planTitle}
                    </span>
                  </span>
                  {task.dueDate ? (
                    <Badge tone="neutral">{formatRelativeDay(task.dueDate, locale as 'bn' | 'en')}</Badge>
                  ) : null}
                </Card>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      {/* --------------------------------------------- upcoming deadlines */}
      <Section
        title={t('upcomingTitle')}
        action={
          <Link href="/timeline" className="type-label-lg text-text-link underline">
            {tc('viewAll')}
          </Link>
        }
      >
        {upcoming.length === 0 ? (
          <Card padding="default">
            <p className="type-body-lg text-text-secondary">{t('upcomingEmpty')}</p>
          </Card>
        ) : (
          <ul className="flex flex-col gap-2">
            {upcoming.map(({ event, opportunitySlug }) => {
              const days = dayCount(event.eventDate);
              const parts = dateParts(event.eventDate);
              const title = cleanTitle(bn ? event.titleBn : event.title);
              const urgent = days <= 7;
              return (
                <li key={event.id}>
                  <Card padding="compact" className="flex items-center gap-4">
                    <span
                      aria-hidden="true"
                      className={`flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-lg tabular ${urgent ? 'bg-ramp-error-100 text-ramp-error-700' : 'bg-surface-brand-subtle text-text-brand'}`}
                    >
                      <span className="type-heading-sm leading-none">{parts.day}</span>
                      <span className="type-caption mt-0.5 leading-none">{parts.month}</span>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="type-body-lg block text-text-primary clamp-2">{title}</span>
                      <span className="type-body-md block tabular text-text-secondary">{formatDate(event.eventDate, loc)}</span>
                    </span>
                    <Badge tone={urgent ? 'warning' : 'neutral'}>
                      {days <= 0 ? t('dueToday') : days === 1 ? t('dueTomorrow') : t('dueInDays', { n: days })}
                    </Badge>
                    {opportunitySlug ? (
                      <Link
                        href={`/opportunities/${opportunitySlug}`}
                        aria-label={`${title} — ${tc('viewDetails')}`}
                        className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-pill text-text-secondary hover:bg-surface-sunken focus-visible:outline-3 focus-visible:outline-stroke-focus focus-visible:outline-offset-2"
                      >
                        <ArrowRight size={20} className="icon rtl:rotate-180" aria-hidden="true" />
                      </Link>
                    ) : null}
                  </Card>
                </li>
              );
            })}
          </ul>
        )}
      </Section>

      {/* ----------------------------------------------- recommendations */}
      <Section
        title={t('recommendedTitle')}
        action={
          <Link href="/opportunities" className="type-label-lg text-text-link underline">
            {tc('viewAll')}
          </Link>
        }
      >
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
      </Section>

      {/* ------------------------------------------------------- saved */}
      <Section
        title={t('savedTitle')}
        action={
          <Link href="/saved" className="type-label-lg text-text-link underline">
            {tc('viewAll')}
          </Link>
        }
      >
        {saved.length === 0 ? (
          <Card padding="default">
            <p className="type-body-lg text-text-secondary">
              {bn ? 'এখনো কিছু সেভ করেননি।' : 'You have not saved anything yet.'}
            </p>
          </Card>
        ) : (
          <div className="flex flex-wrap gap-2">
            {Object.entries(counts).map(([status, n]) => (
              <Badge key={status} tone={status === 'applied' || status === 'approved' ? 'success' : 'neutral'}>
                {status.replace(/_/g, ' ')} · <Num value={n} />
              </Badge>
            ))}
          </div>
        )}
      </Section>

      {/* -------------------------------------------------- my reports */}
      {SHOW_PROTOTYPE_FEATURES && myIssues.length > 0 ? (
        <Section
          title={ti('myReports')}
          action={<Link href="/issues?mine=1" className="type-label-lg text-text-link underline">{tc('viewAll')}</Link>}
        >
          <ul className="flex flex-col gap-2">
            {myIssues.map((issue) => (
              <li key={issue.id}>
                <Card padding="compact" className="flex items-center gap-3">
                  <span className="min-w-0 flex-1">
                    <span className="type-body-lg block text-text-primary clamp-2">{issue.title}</span>
                  </span>
                  <Badge tone={issue.status === 'verified' || issue.status === 'completed' ? 'success' : 'neutral'}>
                    {ti(`status.${issue.status}`)}
                  </Badge>
                </Card>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      {/* -------------------------------------------- recent conversation */}
      {recentConversation[0] ? (
        <Section title={t('recentChatTitle')}>
          <Card padding="default" className="flex flex-col gap-3">
            <p className="type-body-lg text-text-primary clamp-2">
              {recentConversation[0].title ?? recentConversation[0].summary ?? ''}
            </p>
            <Link
              href={`/chat?c=${recentConversation[0].id}`}
              className="inline-flex min-h-14 items-center justify-center gap-2 rounded-md border-1.5 border-stroke px-6 type-label-lg text-text-brand hover:bg-surface-brand-subtle focus-visible:outline-3 focus-visible:outline-stroke-focus focus-visible:outline-offset-2"
            >
              {tp('title')}
              <ArrowRight size={20} className="icon" aria-hidden="true" />
            </Link>
          </Card>
        </Section>
      ) : null}
    </div>
  );
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'nav' });
  return { title: t('dashboard') };
}

export const dynamic = 'force-dynamic';
