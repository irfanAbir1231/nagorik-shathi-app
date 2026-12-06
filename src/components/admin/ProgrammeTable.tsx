'use client';

import { useMemo, useState } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { useMutation } from '@tanstack/react-query';
import {
  AlertTriangle, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Download, ExternalLink, Search, ShieldCheck,
} from 'lucide-react';
import { Link, useRouter } from '@/i18n/navigation';
import { api, ApiError } from '@/lib/api/client';
import { Button } from '@/components/primitives/Button';
import {
  StatusPill, pagerActive, pagerButton, tableCell, tableHeadCell, toolbarButton, toolbarSearch, toolbarSelect, toolbarToggle,
  type PillTone,
} from '@/components/admin/adminUi';
import { ConfirmDialog } from '@/components/primitives/Sheet';
import { useToast } from '@/components/providers/ToastProvider';
import { formatDate } from '@/lib/format/dates';
import { pageWindow } from '@/lib/format/pagination';
import type { VerificationStatus } from '@/lib/domain/enums';

export interface ProgrammeRow {
  readonly id: string;
  readonly slug: string;
  readonly title: string;
  readonly titleBn: string;
  readonly category: string;
  readonly status: string;
  readonly verificationStatus: VerificationStatus;
  readonly version: number;
  readonly deadline: string | null;
  readonly lastVerifiedAt: string | null;
  readonly updatedAt: string;
  readonly organizationName: string;
  readonly ruleCount: number;
}

const VERIFICATION_TONE: Record<VerificationStatus, PillTone> = {
  verified: 'success',
  pending_review: 'warning',
  unverified_sample: 'warning',
  outdated: 'error',
  disputed: 'error',
};

/**
 * Programme table with search, filters, and the verify action.
 *
 * Verification is a CONFIRMED action, not a toggle: marking a record verified is
 * an assertion that a human checked it against the official circular, and it
 * lifts the confidence ceiling from 65% to 100% for every citizen who sees it.
 * A misclick there is a trust failure, so it gets a dialog that says so.
 */
export function ProgrammeTable({
  items,
  canVerify,
}: {
  readonly items: readonly ProgrammeRow[];
  readonly canVerify: boolean;
}) {
  const t = useTranslations('admin');
  const tt = useTranslations('trust');
  const tc = useTranslations('common');
  const te = useTranslations('errors');
  const locale = useLocale() as 'bn' | 'en';
  const toast = useToast();
  const router = useRouter();

  const [search, setSearch] = useState('');
  const [onlyMissingRules, setOnlyMissingRules] = useState(false);
  const [onlyUnverified, setOnlyUnverified] = useState(false);
  const [sort, setSort] = useState<'updated' | 'title' | 'deadline'>('updated');
  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(1);
  const [goTo, setGoTo] = useState('');
  const [confirmVerify, setConfirmVerify] = useState<ProgrammeRow | null>(null);

  const verify = useMutation({
    mutationFn: (id: string) => api.patch(`/admin/programs/${id}`, { verificationStatus: 'verified' }),
    onSuccess: () => {
      setConfirmVerify(null);
      toast.show({ tone: 'success', message: tt('verified') });
      router.refresh();
    },
    onError: (error) => {
      setConfirmVerify(null);
      toast.show({ tone: 'error', message: error instanceof ApiError ? error.message : te('genericBody') });
    },
  });

  const nameOf = (item: ProgrammeRow) => (locale === 'bn' ? item.titleBn : item.title);

  const visible = useMemo(() => {
    const needle = search.trim().toLowerCase();
    const filtered = items.filter((item) => {
      if (onlyMissingRules && item.ruleCount > 0) return false;
      if (onlyUnverified && item.verificationStatus === 'verified') return false;
      if (!needle) return true;
      return (
        item.title.toLowerCase().includes(needle) ||
        item.titleBn.includes(search.trim()) ||
        item.slug.includes(needle) ||
        item.organizationName.toLowerCase().includes(needle)
      );
    });
    return [...filtered].sort((a, b) => {
      if (sort === 'title') return a.title.localeCompare(b.title);
      if (sort === 'deadline') {
        // Programmes without a deadline go last.
        const da = a.deadline ? Date.parse(a.deadline) : Infinity;
        const db = b.deadline ? Date.parse(b.deadline) : Infinity;
        return da - db;
      }
      return Date.parse(b.updatedAt) - Date.parse(a.updatedAt);
    });
  }, [items, onlyMissingRules, onlyUnverified, search, sort]);

  const pages = Math.max(1, Math.ceil(visible.length / perPage));
  const current = Math.min(page, pages);
  const from = visible.length === 0 ? 0 : (current - 1) * perPage + 1;
  const to = Math.min(visible.length, current * perPage);
  const rows = visible.slice((current - 1) * perPage, current * perPage);

  const verificationLabel = (status: VerificationStatus) =>
    status === 'verified'
      ? tt('verified')
      : status === 'unverified_sample'
        ? tt('unverifiedSample')
        : status === 'pending_review'
          ? tt('pendingReview')
          : status === 'outdated'
            ? tt('outdated')
            : tt('disputed');

  /** CSV of exactly what the filters currently show. Programme data only; nothing about people. */
  const exportCsv = () => {
    const cell = (value: string | number | null) => `"${String(value ?? '').replace(/"/g, '""')}"`;
    const header = [t('colProgramme'), t('colCategory'), t('colStatus'), t('colVerification'), t('colRules'), t('colDeadline'), t('colUpdated')];
    const lines = visible.map((item) =>
      [
        `${item.title} / ${item.titleBn}`,
        item.category.replace(/_/g, ' '),
        item.status,
        verificationLabel(item.verificationStatus),
        item.ruleCount,
        item.deadline ? item.deadline.slice(0, 10) : '',
        item.updatedAt.slice(0, 10),
      ].map(cell).join(','),
    );
    const blob = new Blob(['\uFEFF' + [header.map(cell).join(','), ...lines].join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `programmes-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const reset = (apply: () => void) => {
    apply();
    setPage(1);
  };

  return (
    <div className="flex flex-col gap-4">
      {/* ----------------------------------------------------------- toolbar */}
      <div className="flex flex-wrap items-center gap-2">
        <label className="relative w-full min-w-48 sm:w-64">
          <span className="sr-only">{tc('search')}</span>
          <Search size={15} className="icon pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-text-tertiary" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => reset(() => setSearch(e.target.value))}
            placeholder={tc('search')}
            className={toolbarSearch}
          />
        </label>

        <span aria-hidden="true" className="mx-1 hidden h-5 w-px bg-stroke-subtle lg:block" />

        <button type="button" role="switch" aria-checked={onlyMissingRules} onClick={() => reset(() => setOnlyMissingRules((v) => !v))} className={toolbarToggle(onlyMissingRules)}>
          {t('missingRules')}
          <span className="tabular text-text-tertiary">{items.filter((i) => i.ruleCount === 0).length}</span>
        </button>
        <button type="button" role="switch" aria-checked={onlyUnverified} onClick={() => reset(() => setOnlyUnverified((v) => !v))} className={toolbarToggle(onlyUnverified)}>
          {tt('unverifiedSample')}
          <span className="tabular text-text-tertiary">{items.filter((i) => i.verificationStatus !== 'verified').length}</span>
        </button>

        <div className="ms-auto flex flex-wrap items-center gap-2">
          <label className="flex items-center">
            <span className="sr-only">{t('tableSort')}</span>
            <select value={sort} onChange={(e) => reset(() => setSort(e.target.value as typeof sort))} className={toolbarSelect}>
              <option value="updated">{t('sortUpdated')}</option>
              <option value="title">{t('sortTitle')}</option>
              <option value="deadline">{t('sortDeadline')}</option>
            </select>
          </label>
          <button type="button" onClick={exportCsv} disabled={visible.length === 0} className={toolbarButton}>
            <Download size={15} className="icon" aria-hidden="true" />
            {t('tableExport')}
          </button>
        </div>
      </div>

      {/* ------------------------------------------------------------- table */}
      <div className="overflow-x-auto rounded-xl border border-stroke-subtle">
        <table className="w-full min-w-[58rem] border-collapse text-start">
          <thead className="bg-ramp-neutral-50">
            <tr>
              <th scope="col" className={tableHeadCell}>{t('colProgramme')}</th>
              <th scope="col" className={tableHeadCell}>{t('colCategory')}</th>
              <th scope="col" className={tableHeadCell}>{t('colStatus')}</th>
              <th scope="col" className={tableHeadCell}>{t('colVerification')}</th>
              <th scope="col" className={tableHeadCell}>{t('colRules')}</th>
              <th scope="col" className={tableHeadCell}>{t('colDeadline')}</th>
              <th scope="col" className={`${tableHeadCell} text-end`}>{t('colAction')}</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center text-[13px] text-text-secondary">{t('tableEmpty')}</td>
              </tr>
            ) : (
              rows.map((item) => (
                <tr key={item.id} className="border-t border-stroke-subtle align-middle hover:bg-ramp-neutral-50">
                  <td className={`${tableCell} max-w-72`}>
                    <div className="flex items-start gap-1.5">
                      <div className="min-w-0 flex-1">
                        <p className="text-[13px] font-medium text-text-primary clamp-2">{nameOf(item)}</p>
                        <p className="mt-0.5 truncate text-[12px] text-text-secondary">{item.organizationName}</p>
                      </div>
                      <Link
                        href={`/opportunities/${item.slug}`}
                        aria-label={`${item.title}: ${tc('viewDetails')}`}
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-text-tertiary hover:bg-surface-sunken hover:text-text-primary focus-visible:outline-2 focus-visible:outline-stroke-focus"
                      >
                        <ExternalLink size={14} className="icon" aria-hidden="true" />
                      </Link>
                    </div>
                  </td>
                  <td className={tableCell}><StatusPill tone="neutral">{item.category.replace(/_/g, ' ')}</StatusPill></td>
                  <td className={tableCell}>
                    <StatusPill tone={item.status === 'open' ? 'success' : item.status === 'draft' ? 'warning' : 'neutral'}>{item.status}</StatusPill>
                  </td>
                  <td className={tableCell}>
                    <StatusPill tone={VERIFICATION_TONE[item.verificationStatus]}>{verificationLabel(item.verificationStatus)}</StatusPill>
                  </td>
                  <td className={tableCell}>
                    {item.ruleCount === 0 ? (
                      <StatusPill tone="error" icon={<AlertTriangle size={12} className="icon" />}>{t('missingRules')}</StatusPill>
                    ) : (
                      <StatusPill tone="neutral">{item.ruleCount} · v{item.version}</StatusPill>
                    )}
                  </td>
                  <td className={`${tableCell} tabular text-text-secondary`}>
                    {item.deadline ? formatDate(new Date(item.deadline), locale, { style: 'short' }) : '—'}
                  </td>
                  <td className={`${tableCell} text-end`}>
                    {item.verificationStatus !== 'verified' ? (
                      <Button
                        variant="secondary"
                        size="sm"
                        className="!my-0 !min-h-8 !min-w-0 !gap-1.5 !px-3"
                        fullWidth={false}
                        disabled={!canVerify || item.ruleCount === 0}
                        disabledReason={
                          !canVerify
                            ? locale === 'bn'
                              ? 'শুধু প্রশাসক যাচাই করতে পারেন।'
                              : 'Only an administrator can verify.'
                            : locale === 'bn'
                              ? 'নিয়ম না থাকলে যাচাই করা যায় না।'
                              : 'Cannot verify a programme with no rules.'
                        }
                        onClick={() => setConfirmVerify(item)}
                        leadingIcon={<ShieldCheck size={15} className="icon" />}
                      >
                        {t('verifyRecord')}
                      </Button>
                    ) : (
                      <span className="text-[12px] text-text-success">
                        {t('tableVerifiedOn', { date: item.lastVerifiedAt ? formatDate(new Date(item.lastVerifiedAt), locale) : t('tableNever') })}
                      </span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* ------------------------------------------------------------ footer */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 text-[13px] text-text-secondary">
          <label className="flex items-center gap-2">
            <span>{t('tablePerPage')}</span>
            <select value={perPage} onChange={(e) => { setPerPage(Number(e.target.value)); setPage(1); }} className={toolbarSelect}>
              {[10, 25, 50].map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </label>
          <span className="tabular" aria-live="polite">{t('tableShowing', { from, to, total: visible.length })}</span>
        </div>

        <nav aria-label={t('tableGoTo')} className="flex flex-wrap items-center gap-1">
          <button type="button" className={pagerButton} onClick={() => setPage(1)} disabled={current === 1} aria-label={t('tableFirst')}>
            <ChevronsLeft size={14} className="icon" aria-hidden="true" />
          </button>
          <button type="button" className={pagerButton} onClick={() => setPage(current - 1)} disabled={current === 1} aria-label={t('tablePrev')}>
            <ChevronLeft size={14} className="icon" aria-hidden="true" />
          </button>
          {pageWindow(current, pages).map((entry, i) =>
            entry === '…' ? (
              <span key={`gap-${i}`} aria-hidden="true" className="px-1 text-text-tertiary">…</span>
            ) : (
              <button
                key={entry}
                type="button"
                onClick={() => setPage(entry)}
                aria-label={t('tablePage', { page: entry })}
                aria-current={entry === current ? 'page' : undefined}
                className={`${pagerButton} ${entry === current ? pagerActive : ''}`}
              >
                {entry}
              </button>
            ),
          )}
          <button type="button" className={pagerButton} onClick={() => setPage(current + 1)} disabled={current === pages} aria-label={t('tableNext')}>
            <ChevronRight size={14} className="icon" aria-hidden="true" />
          </button>
          <button type="button" className={pagerButton} onClick={() => setPage(pages)} disabled={current === pages} aria-label={t('tableLast')}>
            <ChevronsRight size={14} className="icon" aria-hidden="true" />
          </button>
        </nav>

        <form
          className="flex items-center gap-2 text-[13px] text-text-secondary"
          onSubmit={(e) => {
            e.preventDefault();
            const n = Number(goTo);
            if (Number.isInteger(n) && n >= 1 && n <= pages) setPage(n);
            setGoTo('');
          }}
        >
          <label htmlFor="prog-goto">{t('tableGoTo')}</label>
          <input
            id="prog-goto"
            value={goTo}
            onChange={(e) => setGoTo(e.target.value.replace(/\D/g, ''))}
            inputMode="numeric"
            className="h-8 w-14 rounded-lg border border-stroke-default bg-surface px-2 text-center text-[13px] tabular text-text-primary focus-visible:outline-2 focus-visible:outline-stroke-focus"
          />
          <button type="submit" className="h-8 rounded-lg px-2 text-[13px] font-medium text-text-primary hover:bg-surface-sunken focus-visible:outline-2 focus-visible:outline-stroke-focus">
            {t('tableGo')} ›
          </button>
        </form>
      </div>

      <ConfirmDialog
        open={confirmVerify !== null}
        onClose={() => setConfirmVerify(null)}
        onConfirm={() => confirmVerify && verify.mutate(confirmVerify.id)}
        title={t('verifyRecord')}
        description={`${t('verifyWarning')} ${confirmVerify ? `— ${confirmVerify.title}` : ''}`}
        confirmLabel={t('verifyRecord')}
        cancelLabel={tc('cancel')}
        confirming={verify.isPending}
        confirmingLabel={tc('loading')}
      />
    </div>
  );
}
