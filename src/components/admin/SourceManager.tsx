'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { useMutation } from '@tanstack/react-query';
import { Plus, RefreshCw, Power } from 'lucide-react';
import { useRouter } from '@/i18n/navigation';
import { api, ApiError } from '@/lib/api/client';
import { Button } from '@/components/primitives/Button';
import { StatusPill, primaryButton, tableCell, tableHeadCell } from '@/components/admin/adminUi';
import { EmptyState } from '@/components/primitives/States';
import { NativeSelect, PlainInput } from '@/components/admin/AdminFields';
import { useToast } from '@/components/providers/ToastProvider';
import { formatTimeAgo } from '@/lib/format/dates';
import type { SourceKind } from '@/lib/domain/enums';

export interface SourceRow {
  readonly id: string;
  readonly name: string;
  readonly baseUrl: string;
  readonly kind: SourceKind;
  readonly enabled: boolean;
  readonly aiRestricted: boolean;
  readonly pagesPerRun: number;
  readonly lastRunAt: string | null;
  readonly lastStatus: string | null;
  readonly lastError: string | null;
}

interface RunResult {
  result: { detail?: { sources?: { pagesRead: number; newCandidates: number; changeCandidates: number }[] } };
}

/** Watched government sites: add, turn on/off, check now. */
export function SourceManager({ sources, canManage }: { readonly sources: readonly SourceRow[]; readonly canManage: boolean }) {
  const p = useTranslations('adminPortal');
  const te = useTranslations('errors');
  const locale = useLocale() as 'bn' | 'en';
  const toast = useToast();
  const router = useRouter();

  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ name: '', baseUrl: '', kind: 'dss_portal' as SourceKind });
  const [running, setRunning] = useState<string | null>(null);
  const onError = (error: unknown) => toast.show({ tone: 'error', message: error instanceof ApiError ? error.message : te('genericBody') });

  const add = useMutation({
    mutationFn: () =>
      api.post('/admin/sources', {
        ...form,
        listPaths: form.kind === 'dss_portal' ? ['/views/sitemap', '/pages/notices'] : [],
      }),
    onSuccess: () => {
      setAdding(false);
      setForm({ name: '', baseUrl: '', kind: 'dss_portal' });
      router.refresh();
    },
    onError,
  });

  const toggle = useMutation({
    mutationFn: (source: SourceRow) => api.patch(`/admin/sources/${source.id}`, { enabled: !source.enabled }),
    onSuccess: () => router.refresh(),
    onError,
  });

  const run = useMutation({
    mutationFn: (id: string) => api.post<RunResult>(`/admin/sources/${id}`, {}),
    onSuccess: (data) => {
      const s = data.result.detail?.sources?.[0];
      toast.show({
        tone: 'success',
        message: s ? p('sources.result', { pages: s.pagesRead, created: s.newCandidates, changes: s.changeCandidates }) : p('saved'),
      });
      router.refresh();
    },
    onError,
    onSettled: () => setRunning(null),
  });

  const kindLabel = (kind: SourceKind) =>
    kind === 'dss_portal' ? p('sources.kindDss') : kind === 'single_page' ? p('sources.kindSingle') : p('sources.kindManual');

  const small = '!my-0 !min-h-8 !min-w-0 !gap-1.5 !px-3';

  return (
    <div className="flex flex-col gap-4">
      {canManage ? (
        <div className="flex justify-end">
          <button type="button" aria-expanded={adding} onClick={() => setAdding((v) => !v)} className={primaryButton}>
            <Plus size={15} className="icon" aria-hidden="true" />
            {p('sources.add')}
          </button>
        </div>
      ) : null}

      {adding ? (
        <div className="rounded-xl border border-stroke-subtle bg-surface p-4">
          <form
            className="grid gap-3 md:grid-cols-[1fr_1fr_auto_auto] md:items-end"
            onSubmit={(e) => {
              e.preventDefault();
              add.mutate();
            }}
          >
            <PlainInput id="source-name" label={p('sources.name')} required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <PlainInput id="source-url" type="url" label={p('sources.baseUrl')} placeholder="https://…gov.bd/" required value={form.baseUrl} onChange={(e) => setForm({ ...form, baseUrl: e.target.value })} />
            <NativeSelect
              id="source-kind"
              label={p('sources.kind')}
              value={form.kind}
              onChange={(e) => setForm({ ...form, kind: e.target.value as SourceKind })}
              options={(['dss_portal', 'single_page', 'manual'] as const).map((k) => ({ value: k, label: kindLabel(k) }))}
            />
            <Button type="submit" size="md" fullWidth={false} loading={add.isPending} loadingLabel={p('sources.add')}>
              {p('sources.add')}
            </Button>
          </form>
        </div>
      ) : null}

      {sources.length === 0 ? (
        <EmptyState title={p('sources.empty')} />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-stroke-subtle">
          <table className="w-full min-w-[56rem] border-collapse text-start">
            <thead className="bg-ramp-neutral-50">
              <tr>
                <th scope="col" className={tableHeadCell}>{p('sources.name')}</th>
                <th scope="col" className={tableHeadCell}>{p('sources.kind')}</th>
                <th scope="col" className={tableHeadCell}>{p('sources.lastRun')}</th>
                <th scope="col" className={`${tableHeadCell} text-end`}>{p('sources.pagesPerRun')}</th>
                <th scope="col" className={`${tableHeadCell} text-end`} />
              </tr>
            </thead>
            <tbody>
              {sources.map((source) => (
                <tr key={source.id} className="border-t border-stroke-subtle align-middle hover:bg-ramp-neutral-50">
                  <td className={`${tableCell} max-w-sm`}>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[13px] font-medium text-text-primary">{source.name}</span>
                      <StatusPill tone={source.enabled ? 'success' : 'neutral'}>{source.enabled ? p('sources.enabled') : p('sources.disabled')}</StatusPill>
                    </div>
                    <a href={source.baseUrl} target="_blank" rel="noopener noreferrer" className="mt-0.5 block break-all text-[12px] text-text-link hover:underline">
                      {source.baseUrl}
                    </a>
                  </td>
                  <td className={tableCell}>
                    <div className="flex flex-wrap gap-1.5">
                      <StatusPill tone="neutral">{kindLabel(source.kind)}</StatusPill>
                      {source.aiRestricted ? <StatusPill tone="warning">{p('sources.aiRestricted')}</StatusPill> : null}
                    </div>
                  </td>
                  <td className={`${tableCell} text-text-secondary`}>
                    {source.lastRunAt ? formatTimeAgo(new Date(source.lastRunAt), locale) : p('never')}
                    {source.lastStatus ? <span className="text-text-tertiary"> · {source.lastStatus}</span> : null}
                    {source.lastError ? (
                      <p className="mt-0.5 text-[12px] text-text-error">
                        {p('sources.lastError')}: {source.lastError}
                      </p>
                    ) : null}
                  </td>
                  <td className={`${tableCell} text-end tabular text-text-secondary`}>{source.pagesPerRun}</td>
                  <td className={`${tableCell} text-end`}>
                    <div className="flex flex-wrap justify-end gap-2">
                      {source.kind !== 'manual' ? (
                        <Button
                          size="sm"
                          variant="secondary"
                          fullWidth={false}
                          className={small}
                          disabled={!source.enabled || running !== null}
                          loading={running === source.id}
                          loadingLabel={p('sources.checking')}
                          onClick={() => {
                            setRunning(source.id);
                            run.mutate(source.id);
                          }}
                          leadingIcon={<RefreshCw size={14} className="icon" />}
                        >
                          {p('sources.checkNow')}
                        </Button>
                      ) : null}
                      {canManage ? (
                        <Button
                          size="sm"
                          variant="tertiary"
                          fullWidth={false}
                          className={small}
                          loading={toggle.isPending}
                          loadingLabel={p('sources.enable')}
                          onClick={() => toggle.mutate(source)}
                          leadingIcon={<Power size={14} className="icon" />}
                        >
                          {source.enabled ? p('sources.disable') : p('sources.enable')}
                        </Button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
