import { Suspense } from 'react';
import { ContentSkeleton } from '@/components/layout/ContentSkeleton';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { redirect } from 'next/navigation';
import { CalendarDays } from 'lucide-react';
import { getFullSessionOnce as getFullSession } from '@/lib/http/session-cache';
import { listTimeline, syncTimelineDeadlines, generateDeadlineReminders } from '@/modules/citizen/citizen.service';
import { EmptyState } from '@/components/primitives/States';
import { TimelineView } from '@/components/timeline/TimelineView';
import { addDays } from '@/lib/format/dates';
import { PageHeader } from '@/components/layout/PageHeader';

/**
 * Opportunity Timeline — PRD §Feature 13 and §65.
 *
 * Loading the page reconciles the timeline and creates any due reminders, so it
 * is correct even between scheduled job runs. A 120-day window is loaded rather
 * than a single month: switching months is then instant and offline-tolerant,
 * which matters far more on a slow connection than a marginally smaller payload.
 */
async function TimelineContent({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  const session = await getFullSession();
  if (!session) redirect(`/${locale}/login`);

  const t = await getTranslations('timeline');

  const now = new Date();
  const range = { userId: session.userId, from: addDays(now, -30), to: addDays(now, 120), limit: 400 };
  // Read, sync and reminders run together; the list is read again only when the
  // sync added a deadline, so this load still shows it.
  const [firstRead, synced] = await Promise.all([
    listTimeline(range),
    syncTimelineDeadlines(session.userId),
    generateDeadlineReminders(session.userId, 7),
  ]);
  const events = synced > 0 ? await listTimeline(range) : firstRead;

  return (
    <div className="flex flex-col gap-6">
      {events.length === 0 ? (
        <EmptyState
          icon={<CalendarDays size={64} className="icon" strokeWidth={1.5} />}
          title={t('emptyTitle')}
          description={t('emptyBody')}
        />
      ) : (
        <TimelineView
          events={events.map(({ event, opportunity }) => ({
            id: event.id,
            type: event.type,
            title: event.title,
            titleBn: event.titleBn,
            description: event.description,
            descriptionBn: event.descriptionBn,
            eventDate: event.eventDate.toISOString(),
            completed: event.completed,
            opportunitySlug: opportunity?.slug ?? null,
          }))}
        />
      )}
    </div>
  );
}

/**
 * The title block is drawn immediately; only the data below it waits, behind a
 * skeleton, so changing page never shows a blank screen.
 */
export default async function TimelinePage(props: React.ComponentProps<typeof TimelineContent>) {
  const { locale } = await props.params;
  setRequestLocale(locale);
  const t = await getTranslations('timeline');
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t('title')} subtitle={t('subtitle')} />
      <Suspense fallback={<ContentSkeleton />}>
        <div className="fade-soft">
          <TimelineContent {...props} />
        </div>
      </Suspense>
    </div>
  );
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'timeline' });
  return { title: t('title') };
}

export const dynamic = 'force-dynamic';
