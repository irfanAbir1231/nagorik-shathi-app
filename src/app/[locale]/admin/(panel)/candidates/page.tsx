import { getTranslations, setRequestLocale } from 'next-intl/server';
import { redirect } from 'next/navigation';
import { isStaff } from '@/lib/http/session';
import { getFullSessionOnce } from '@/lib/http/session-cache';
import { listCandidates } from '@/modules/discovery/candidates.service';
import { CANDIDATE_STATUSES, type CandidateStatus } from '@/lib/domain/enums';
import type { CandidateDraft } from '@/modules/discovery/extract';
import { SubmitLinkForm } from '@/components/admin/SubmitLinkForm';
import { StatusPill, tableCell, tableHeadCell } from '@/components/admin/adminUi';
import { EmptyState } from '@/components/primitives/States';
import { Link } from '@/i18n/navigation';
import { formatTimeAgo } from '@/lib/format/dates';
import { cn } from '@/lib/utils/cn';
import { AdminPageHeader } from '@/components/admin/AdminPage';

const TAB_KEY: Record<CandidateStatus, string> = {
  pending: 'tabPending',
  snoozed: 'tabSnoozed',
  approved: 'tabApproved',
  rejected: 'tabRejected',
  duplicate: 'tabDuplicate',
};

/**
 * The review inbox for services found on government sites. Nothing here is
 * visible to citizens until an administrator approves it.
 */
export default async function CandidatesPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ status?: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const lang = locale === 'bn' ? 'bn' : 'en';

  const session = await getFullSessionOnce();
  if (!session) redirect(`/${locale}/login`);
  if (!isStaff(session.user.role)) redirect(`/${locale}/dashboard`);

  const p = await getTranslations('adminPortal');
  const requested = (await searchParams).status;
  const status: CandidateStatus = CANDIDATE_STATUSES.includes(requested as CandidateStatus) ? (requested as CandidateStatus) : 'pending';
  const { items, counts } = await listCandidates({ status });

  return (
    <div className="flex flex-col gap-4">
      <AdminPageHeader title={p('candidates.title')} description={p('candidates.intro')} />

      <div className="rounded-xl border border-stroke-subtle bg-surface p-4">
        <SubmitLinkForm />
      </div>

      <nav aria-label={p('candidates.title')} className="overflow-x-auto no-scrollbar">
        <ul className="flex gap-1 border-b border-stroke-subtle">
          {CANDIDATE_STATUSES.map((s) => (
            <li key={s}>
              <Link
                href={`/admin/candidates?status=${s}`}
                aria-current={s === status ? 'page' : undefined}
                className={cn(
                  'inline-flex h-9 items-center gap-2 border-b-2 px-3 text-[13px] font-medium',
                  s === status ? 'border-stroke-brand text-text-brand' : 'border-transparent text-text-secondary hover:text-text-primary',
                )}
              >
                {p(`candidates.${TAB_KEY[s]}`)}
                <span className="tabular text-text-tertiary">{counts[s] ?? 0}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {items.length === 0 ? (
        <EmptyState title={p('candidates.empty')} />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-stroke-subtle">
          <table className="w-full min-w-[52rem] border-collapse text-start">
            <thead className="bg-ramp-neutral-50">
              <tr>
                <th scope="col" className={tableHeadCell}>{lang === 'bn' ? 'সেবা' : 'Service'}</th>
                <th scope="col" className={tableHeadCell}>{lang === 'bn' ? 'ধরন' : 'Type'}</th>
                <th scope="col" className={tableHeadCell}>{lang === 'bn' ? 'কীভাবে পড়া হয়েছে' : 'Read by'}</th>
                <th scope="col" className={tableHeadCell}>{lang === 'bn' ? 'পূরণ' : 'Completeness'}</th>
                <th scope="col" className={tableHeadCell}>{lang === 'bn' ? 'সতর্কতা' : 'Flags'}</th>
              </tr>
            </thead>
            <tbody>
              {items.map(({ candidate, sourceName }) => {
                const draft = candidate.draft as CandidateDraft;
                const title = (lang === 'bn' ? draft.titleBn || draft.title : draft.title || draft.titleBn) || candidate.sourceUrl;
                const extractorKey = candidate.extractor === 'ai' ? 'extractorAi' : candidate.extractor === 'rules' ? 'extractorRules' : 'extractorManual';
                return (
                  <tr key={candidate.id} className="border-t border-stroke-subtle align-middle hover:bg-ramp-neutral-50">
                    <td className={`${tableCell} max-w-96`}>
                      <Link href={`/admin/candidates/${candidate.id}`} className="text-[13px] font-medium text-text-primary hover:underline clamp-2">
                        {title}
                      </Link>
                      <p className="mt-0.5 text-[12px] text-text-secondary">
                        {sourceName ? p('candidates.foundOn', { source: sourceName }) : p('candidates.addedByLink')} · {formatTimeAgo(candidate.createdAt, lang)}
                      </p>
                    </td>
                    <td className={tableCell}>
                      <StatusPill tone={candidate.kind === 'new' ? 'brand' : 'info'}>
                        {candidate.kind === 'new' ? p('candidates.kindNew') : p('candidates.kindChange')}
                      </StatusPill>
                    </td>
                    <td className={tableCell}>
                      <StatusPill tone={candidate.extractor === 'manual' ? 'warning' : 'neutral'}>{p(`candidates.${extractorKey}`)}</StatusPill>
                    </td>
                    <td className={tableCell}>
                      {candidate.kind === 'new' ? (
                        <StatusPill tone={candidate.confidence >= 1 ? 'success' : 'neutral'}>
                          {p('candidates.completeness', { percent: Math.round(candidate.confidence * 100) })}
                        </StatusPill>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className={tableCell}>
                      {candidate.duplicateOfId ? <StatusPill tone="warning">{p('candidates.possibleDuplicate')}</StatusPill> : <span className="text-text-tertiary">—</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export const dynamic = 'force-dynamic';
