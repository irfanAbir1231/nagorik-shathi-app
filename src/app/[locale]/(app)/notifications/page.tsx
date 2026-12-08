import { Suspense } from 'react';
import { ContentSkeleton } from '@/components/layout/ContentSkeleton';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { redirect } from 'next/navigation';
import { BellOff } from 'lucide-react';
import { getFullSessionOnce as getFullSession } from '@/lib/http/session-cache';
import { listNotifications, unreadCount } from '@/modules/citizen/citizen.service';
import { EmptyState } from '@/components/primitives/States';
import { NotificationList } from '@/components/notifications/NotificationList';
import { PageHeader } from '@/components/layout/PageHeader';

async function NotificationsContent({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  const session = await getFullSession();
  if (!session) redirect(`/${locale}/login`);

  const t = await getTranslations('notifications');
  const [items, unread] = await Promise.all([
    listNotifications(session.userId),
    unreadCount(session.userId),
  ]);

  return (
    <div className="flex flex-col gap-6">
      {items.length === 0 ? (
        <EmptyState
          icon={<BellOff size={64} className="icon" strokeWidth={1.5} />}
          title={t('emptyTitle')}
          description={t('emptyBody')}
        />
      ) : (
        <NotificationList
          items={items.map((n) => ({
            id: n.id,
            title: n.title,
            titleBn: n.titleBn,
            body: n.body,
            bodyBn: n.bodyBn,
            type: n.type,
            read: n.read,
            actionUrl: n.actionUrl,
            createdAt: n.createdAt.toISOString(),
          }))}
          initialUnread={unread}
        />
      )}
    </div>
  );
}

/**
 * The title block is drawn immediately; only the data below it waits, behind a
 * skeleton, so changing page never shows a blank screen.
 */
export default async function NotificationsPage(props: React.ComponentProps<typeof NotificationsContent>) {
  const { locale } = await props.params;
  setRequestLocale(locale);
  const t = await getTranslations('notifications');
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t('title')} subtitle={t('subtitle')} />
      <Suspense fallback={<ContentSkeleton />}>
        <div className="fade-soft">
          <NotificationsContent {...props} />
        </div>
      </Suspense>
    </div>
  );
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'notifications' });
  return { title: t('title') };
}

export const dynamic = 'force-dynamic';
