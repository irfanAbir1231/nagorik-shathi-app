'use client';

import { useMemo, useState } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { useMutation } from '@tanstack/react-query';
import { Trash2, CalendarClock, ArrowRight } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { api, ApiError } from '@/lib/api/client';
import { Card } from '@/components/primitives/Card';
import { Tabs } from '@/components/primitives/Tabs';
import { Badge, VerificationBadge } from '@/components/primitives/Chip';
import { Money } from '@/components/primitives/Money';
import { categoryStyle } from '@/lib/ui/category-style';
import { IconButton } from '@/components/primitives/IconButton';
import { ConfirmDialog } from '@/components/primitives/Sheet';
import { useToast } from '@/components/providers/ToastProvider';
import { formatDate, formatRelativeDay, deadlineUrgency } from '@/lib/format/dates';
import { SAVED_STATUSES, type SavedStatus, type VerificationStatus } from '@/lib/domain/enums';

/**
 * The opportunity tracker — PRD §Feature 18.
 *
 * Status changes are the point of this screen, so the control is a labelled
 * select on each row rather than a drag-and-drop board: dragging is a hidden
 * gesture (BDS §1.2 red line 9) and unusable one-handed on a phone.
 *
 * Removal is double-confirmed because the citizen may have a plan attached to it.
 */

export interface SavedEntry {
  readonly savedId: string;
  readonly status: string;
  readonly note: string | null;
  readonly updatedAt: string;
  readonly opportunity: {
    readonly id: string;
    readonly slug: string;
    readonly title: string;
    readonly titleBn: string;
    readonly category: string;
    readonly deadline: string | null;
    readonly benefitAmount: number | null;
    readonly verificationStatus: VerificationStatus;
  };
  readonly organization: { readonly name: string; readonly nameBn: string };
}

export function SavedBoard({
  items,
  counts,
}: {
  readonly items: readonly SavedEntry[];
  readonly counts: Record<string, number>;
}) {
  const t = useTranslations('saved');
  const tc = useTranslations('common');
  const te = useTranslations('errors');
  const tt = useTranslations('trust');
  const locale = useLocale() as 'bn' | 'en';
  const toast = useToast();

  const [rows, setRows] = useState<SavedEntry[]>([...items]);
  const [tab, setTab] = useState<'all' | SavedStatus>('all');
  const [confirmRemove, setConfirmRemove] = useState<SavedEntry | null>(null);

  const statusLabels: Record<SavedStatus, string> = {
    interested: t('statusInterested'),
    preparing: t('statusPreparing'),
    documents_ready: t('statusDocumentsReady'),
    applied: t('statusApplied'),
    under_review: t('statusUnderReview'),
    approved: t('statusApproved'),
    rejected: t('statusRejected'),
    completed: t('statusCompleted'),
  };

  const updateStatus = useMutation({
    mutationFn: (input: { savedId: string; status: SavedStatus }) =>
      api.patch(`/saved/${input.savedId}`, { status: input.status }),
    onMutate: (input) => {
      const previous = rows.find((r) => r.savedId === input.savedId)?.status;
      setRows((current) =>
        current.map((r) => (r.savedId === input.savedId ? { ...r, status: input.status } : r)),
      );
      return { previous };
    },
    onSuccess: () => toast.show({ tone: 'success', message: tc('saved') }),
    onError: (error, input, context) => {
      if (context?.previous) {
        setRows((current) =>
          current.map((r) => (r.savedId === input.savedId ? { ...r, status: context.previous! } : r)),
        );
      }
      toast.show({ tone: 'error', message: error instanceof ApiError ? error.message : te('genericBody') });
    },
  });

  const remove = useMutation({
    mutationFn: (savedId: string) => api.delete(`/saved/${savedId}`),
    onSuccess: (_data, savedId) => {
      setRows((current) => current.filter((r) => r.savedId !== savedId));
      setConfirmRemove(null);
      toast.show({ tone: 'info', message: t('removed') });
    },
    onError: (error) => {
      setConfirmRemove(null);
      toast.show({ tone: 'error', message: error instanceof ApiError ? error.message : te('genericBody') });
    },
  });

  const visible = useMemo(
    () => (tab === 'all' ? rows : rows.filter((r) => r.status === tab)),
    [rows, tab],
  );

  const tabs = [
    { value: 'all' as const, label: tc('all'), count: rows.length },
    ...(['interested', 'preparing', 'applied', 'completed'] as const).map((status) => ({
      value: status,
      label: statusLabels[status],
      count: counts[status] ?? 0,
    })),
  ];

  return (
    <div className="flex flex-col gap-4">
      <Tabs items={tabs} value={tab} onChange={setTab} label={t('title')} variant="underline" />

      {visible.length === 0 ? (
        <p className="type-body-lg rounded-xl border border-stroke-subtle bg-surface p-5 text-text-secondary">{t('emptyTitle')}</p>
      ) : (
        <ul className="divide-y divide-stroke-subtle overflow-hidden rounded-xl border border-stroke-subtle bg-surface">
          {visible.map((entry) => {
            const deadline = entry.opportunity.deadline ? new Date(entry.opportunity.deadline) : null;
            const urgency = deadlineUrgency(deadline);
            const cat = categoryStyle(entry.opportunity.category);
            const CatIcon = cat.icon;
            const title = locale === 'bn' ? entry.opportunity.titleBn : entry.opportunity.title;
            return (
              <li key={entry.savedId} className="grid grid-cols-[minmax(0,1fr)] gap-4 p-5 xl:grid-cols-[minmax(0,1fr)_13rem_12rem_auto] xl:items-center">
                <div className="flex min-w-0 items-start gap-4">
                  <span
                    aria-hidden="true"
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg"
                    style={{ backgroundColor: `${cat.color}1F`, color: cat.color }}
                  >
                    <CatIcon size={26} className="icon" />
                  </span>
                  <div className="min-w-0">
                    <p className="type-label-md" style={{ color: cat.color }}>{cat.label[locale]}</p>
                    <h3 className="type-heading-sm text-text-primary">
                      <Link
                        href={`/opportunities/${entry.opportunity.slug}`}
                        className="hover:text-text-brand focus-visible:outline-3 focus-visible:outline-stroke-focus focus-visible:outline-offset-2"
                      >
                        {title}
                      </Link>
                    </h3>
                    <p className="type-body-md mt-0.5 text-text-secondary">
                      {locale === 'bn' ? entry.organization.nameBn : entry.organization.name}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <VerificationBadge
                        status={entry.opportunity.verificationStatus}
                        label={
                          entry.opportunity.verificationStatus === 'verified'
                            ? tt('verified')
                            : entry.opportunity.verificationStatus === 'unverified_sample'
                              ? tt('unverifiedSample')
                              : entry.opportunity.verificationStatus === 'pending_review'
                                ? tt('pendingReview')
                                : entry.opportunity.verificationStatus === 'outdated'
                                  ? tt('outdated')
                                  : tt('disputed')
                        }
                      />
                      {entry.opportunity.benefitAmount !== null ? (
                        <Money amount={entry.opportunity.benefitAmount} size="label" />
                      ) : null}
                    </div>
                  </div>
                </div>

                <select
                  aria-label={`${t('changeStatus')}: ${title}`}
                  value={entry.status}
                  onChange={(event) => updateStatus.mutate({ savedId: entry.savedId, status: event.target.value as SavedStatus })}
                  className="min-h-12 w-full rounded-pill border-1.5 border-stroke bg-surface px-4 type-label-md text-text-primary focus-visible:outline-3 focus-visible:outline-stroke-focus focus-visible:outline-offset-2"
                >
                  {SAVED_STATUSES.map((status) => (
                    <option key={status} value={status}>{statusLabels[status]}</option>
                  ))}
                </select>

                <div>
                  {deadline ? (
                    <Badge tone={urgency === 'critical' || urgency === 'expired' ? 'error' : urgency === 'soon' ? 'warning' : 'neutral'}>
                      <CalendarClock size={16} className="icon" aria-hidden="true" />
                      {formatDate(deadline, locale, { style: 'short' })} · {formatRelativeDay(deadline, locale)}
                    </Badge>
                  ) : (
                    <span className="type-body-md text-text-secondary">{tc('noDeadline')}</span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    href={`/opportunities/${entry.opportunity.slug}`}
                    className="inline-flex min-h-12 items-center gap-2 rounded-pill border-1.5 border-stroke px-5 type-label-lg text-text-brand hover:bg-surface-brand-subtle focus-visible:outline-3 focus-visible:outline-stroke-focus focus-visible:outline-offset-2"
                  >
                    {tc('viewDetails')}
                    <ArrowRight size={18} className="icon rtl:rotate-180" aria-hidden="true" />
                  </Link>
                  {/* Its own 48 dp target with clear separation, §5.5. */}
                  <IconButton
                    label={t('removeSaved')}
                    onClick={() => setConfirmRemove(entry)}
                    icon={<Trash2 size={20} className="icon text-text-error" />}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <ConfirmDialog
        open={confirmRemove !== null}
        onClose={() => setConfirmRemove(null)}
        onConfirm={() => confirmRemove && remove.mutate(confirmRemove.savedId)}
        title={t('removeSaved')}
        description={
          confirmRemove
            ? locale === 'bn'
              ? `"${confirmRemove.opportunity.titleBn}" সেভ করা তালিকা থেকে সরানো হবে। আপনার তৈরি করা পরিকল্পনা থাকলে সেটিও আর দেখা যাবে না।`
              : `"${confirmRemove.opportunity.title}" will be removed from your saved list. Any action plan you created for it will no longer appear.`
            : ''
        }
        confirmLabel={t('removeSaved')}
        cancelLabel={tc('cancel')}
        confirming={remove.isPending}
        confirmingLabel={tc('loading')}
      />
    </div>
  );
}
