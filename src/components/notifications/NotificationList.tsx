'use client';

import { useMemo, useState } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { useMutation } from '@tanstack/react-query';
import { CheckCheck, CalendarClock, Sparkles, RefreshCw, FileWarning, Bell, ArrowRight } from 'lucide-react';
import { Link, useRouter } from '@/i18n/navigation';
import { cn } from '@/lib/utils/cn';
import { api } from '@/lib/api/client';
import { Card } from '@/components/primitives/Card';
import { Button } from '@/components/primitives/Button';
import { Badge } from '@/components/primitives/Chip';
import { ReadAloud } from '@/components/voice/ReadAloud';
import { useVoiceActions } from '@/components/providers/VoiceProvider';
import { speakable, spokenList, countInWords, SPOKEN_LIST_LIMIT } from '@/modules/voice/spoken';
import { formatTimeAgo } from '@/lib/format/dates';
import type { NotificationType } from '@/lib/domain/enums';

const TYPE_ICONS: Record<string, typeof Bell> = {
  deadline_reminder: CalendarClock,
  application_reminder: RefreshCw,
  new_opportunity: Sparkles,
  program_updated: RefreshCw,
  document_expiring: FileWarning,
  recommendation_improved: Sparkles,
  system: Bell,
};

export interface NotificationItem {
  readonly id: string;
  readonly title: string;
  readonly titleBn: string;
  readonly body: string;
  readonly bodyBn: string;
  readonly type: NotificationType;
  readonly read: boolean;
  readonly actionUrl: string | null;
  readonly createdAt: string;
}

/**
 * Notification list — PRD §67.
 *
 * Opening a notification marks only that one as read; "mark all" is a separate,
 * explicit action. Auto-reading everything on page view would destroy the
 * citizen's own record of what they had not yet dealt with.
 */
export function NotificationList({
  items,
  initialUnread,
}: {
  readonly items: readonly NotificationItem[];
  readonly initialUnread: number;
}) {
  const t = useTranslations('notifications');
  const tc = useTranslations('common');
  const tv = useTranslations('voice');
  const locale = useLocale() as 'bn' | 'en';
  const router = useRouter();

  const [rows, setRows] = useState<NotificationItem[]>([...items]);
  const [unread, setUnread] = useState(initialUnread);

  /**
   * What read-aloud says here.
   *
   * UNREAD ONLY, and that is the whole design. On screen an unread row is bold
   * with a green dot and a coloured border; in audio those cues do not exist, so
   * reading everything would bury the four things the citizen has not seen among
   * forty they have. If nothing is unread the clip says so rather than reading
   * the archive back.
   *
   * Listening does NOT mark anything read. The rule this component already
   * follows for page views — only an explicit open marks one read — matters more
   * for voice, not less: a citizen who cannot see the list has no way to notice
   * their own record of what still needs dealing with being wiped.
   */
  const spokenUnread = useMemo(() => {
    const pending = rows.filter((row) => !row.read);
    if (pending.length === 0) return speakable(locale, [tv('nothingToRead')]);

    const lines = pending.map((row) =>
      [
        locale === 'bn' ? row.titleBn : row.title,
        locale === 'bn' ? row.bodyBn : row.body,
      ]
        .filter((part) => part.trim().length > 0)
        .join(' — '),
    );

    return speakable(locale, [
      t('unreadCount', { count: countInWords(pending.length, locale) }),
      spokenList(locale, lines, {
        limit: SPOKEN_LIST_LIMIT,
        more: (remaining) => tv('moreNotRead', { count: countInWords(remaining, locale) }),
      }),
    ]);
  }, [rows, locale, t, tv]);


  const markRead = useMutation({
    mutationFn: (input: { ids?: string[]; all?: boolean }) => api.patch('/notifications', input),
    onSuccess: (_data, input) => {
      if (input.all) {
        setRows((current) => current.map((r) => ({ ...r, read: true })));
        setUnread(0);
      } else {
        setRows((current) =>
          current.map((r) => (input.ids?.includes(r.id) ? { ...r, read: true } : r)),
        );
        setUnread((current) => Math.max(0, current - (input.ids?.length ?? 0)));
      }
      router.refresh();
    },
  });

  /**
   * Marking everything read, by voice.
   *
   * `confirm: 'always'` in the registry, and this is one of the clearer cases for
   * it: the action cannot be undone and it erases the citizen's own record of
   * what they had not yet dealt with. Registered only while this screen is
   * mounted, so the phrase never resolves somewhere it would do nothing.
   */
  useVoiceActions({
    'action.markAllRead': () => {
      // Nothing unread: the mutation would be a no-op write, and the citizen has
      // already been told "no notifications" by the read-aloud summary.
      if (unread === 0) return;
      markRead.mutate({ all: true });
    },
  });

  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const shown = filter === 'unread' ? rows.filter((r) => !r.read) : rows;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-8 xl:grid-cols-[minmax(0,1fr)_20rem] xl:gap-10">
      <div className="flex min-w-0 flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div role="group" aria-label={t('title')} className="flex gap-2">
            {(['all', 'unread'] as const).map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={filter === value}
                onClick={() => setFilter(value)}
                className={cn(
                  'inline-flex min-h-12 items-center gap-2 rounded-pill border px-5 type-label-md',
                  'focus-visible:outline-3 focus-visible:outline-stroke-focus focus-visible:outline-offset-2',
                  filter === value
                    ? 'border-transparent bg-surface-brand text-text-on-brand'
                    : 'border-stroke bg-surface text-text-primary hover:bg-surface-sunken',
                )}
              >
                {value === 'all' ? tc('all') : t('filterUnread')}
                {value === 'unread' ? <span className="tabular">{unread}</span> : null}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <ReadAloud text={spokenUnread} />
            <Button
              variant="secondary"
              size="md"
              fullWidth={false}
              className="!rounded-pill"
              disabled={unread === 0}
              disabledReason={tc('none')}
              loading={markRead.isPending}
              loadingLabel={tc('loading')}
              onClick={() => markRead.mutate({ all: true })}
              leadingIcon={<CheckCheck size={20} className="icon" />}
            >
              {t('markAllRead')}
            </Button>
          </div>
        </div>

        {shown.length === 0 ? (
          <p className="type-body-lg rounded-xl border border-stroke-subtle bg-surface p-5 text-text-secondary">{t('emptyTitle')}</p>
        ) : (
          <ul className="divide-y divide-stroke-subtle overflow-hidden rounded-xl border border-stroke-subtle bg-surface">
            {shown.map((notification) => {
              const Icon = TYPE_ICONS[notification.type] ?? Bell;
              const title = locale === 'bn' ? notification.titleBn : notification.title;
              const body = locale === 'bn' ? notification.bodyBn : notification.body;

              const content = (
                <>
                  <span
                    aria-hidden="true"
                    className={cn(
                      'flex h-12 w-12 shrink-0 items-center justify-center rounded-lg',
                      notification.read ? 'bg-surface-sunken text-text-secondary' : 'bg-surface-brand text-text-on-brand',
                    )}
                  >
                    <Icon size={24} className="icon" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-start justify-between gap-3">
                      <span
                        className={cn(
                          'type-body-lg block',
                          notification.read ? 'text-text-secondary' : 'type-strong text-text-primary',
                        )}
                      >
                        {title}
                      </span>
                      <span className="type-caption shrink-0 pt-1 text-text-secondary">
                        {formatTimeAgo(new Date(notification.createdAt), locale)}
                      </span>
                    </span>
                    <span className="type-body-md mt-0.5 block text-text-secondary">{body}</span>
                    {!notification.read ? (
                      <span className="type-label-md mt-2 inline-flex items-center gap-1.5 text-text-brand">
                        <span aria-hidden="true" className="h-2 w-2 rounded-pill bg-surface-brand" />
                        {t('unreadCount', { count: 1 })}
                      </span>
                    ) : null}
                  </span>
                  {notification.actionUrl ? (
                    <ArrowRight size={20} className="icon mt-3 shrink-0 text-text-secondary rtl:rotate-180" aria-hidden="true" />
                  ) : null}
                </>
              );

              const className = cn(
                'flex min-h-20 w-full items-start gap-4 px-5 py-4 text-start',
                'focus-visible:outline-3 focus-visible:outline-stroke-focus focus-visible:outline-offset-[-3px]',
                notification.read ? 'hover:bg-surface-sunken' : 'bg-surface-brand-subtle hover:brightness-95',
              );

              return (
                <li key={notification.id}>
                  {notification.actionUrl ? (
                    <Link
                      href={notification.actionUrl}
                      className={className}
                      onClick={() => {
                        if (!notification.read) markRead.mutate({ ids: [notification.id] });
                      }}
                    >
                      {content}
                    </Link>
                  ) : (
                    <button
                      type="button"
                      className={cn(className, 'w-full')}
                      onClick={() => {
                        if (!notification.read) markRead.mutate({ ids: [notification.id] });
                      }}
                    >
                      {content}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <aside className="rounded-xl border border-stroke-subtle bg-surface p-5 xl:sticky xl:top-28">
        <h2 className="type-heading-sm text-text-primary">{t('prefsTitle')}</h2>
        <p className="type-body-md mt-2 text-text-secondary">{t('prefsBody')}</p>
        <Link
          href="/settings#notifications"
          className="mt-4 inline-flex min-h-12 items-center gap-2 rounded-pill border-1.5 border-stroke px-5 type-label-lg text-text-brand hover:bg-surface-brand-subtle focus-visible:outline-3 focus-visible:outline-stroke-focus focus-visible:outline-offset-2"
        >
          {t('prefsLink')}
          <ArrowRight size={18} className="icon rtl:rotate-180" aria-hidden="true" />
        </Link>
      </aside>
    </div>
  );
}
