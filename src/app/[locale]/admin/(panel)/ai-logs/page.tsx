import { getTranslations, setRequestLocale } from 'next-intl/server';
import { redirect } from 'next/navigation';
import { desc, eq, sql } from 'drizzle-orm';
import { AlertTriangle, Cpu } from 'lucide-react';
import { db } from '@/lib/db/client';
import { aiLogs, users } from '@/lib/db/schema';
import { isStaff } from '@/lib/http/session';
import { getFullSessionOnce } from '@/lib/http/session-cache';
import { StatusPill, tableCell, tableHeadCell } from '@/components/admin/adminUi';
import { EmptyState } from '@/components/primitives/States';
import { formatTimeAgo } from '@/lib/format/dates';
import { AdminPageHeader } from '@/components/admin/AdminPage';

/**
 * AI log viewer — PRD §Feature 20 ("Review AI Logs").
 *
 * Only the 500-character summary captured at write time is shown, never a full
 * transcript. An operator auditing AI quality does not need a citizen's complete
 * personal narrative, and storing less of it is the privacy-by-design position
 * PRD §121 asks for.
 */
export default async function AdminAiLogsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const bn = locale === 'bn';

  const session = await getFullSessionOnce();
  if (!session) redirect(`/${locale}/login`);
  if (!isStaff(session.user.role)) redirect(`/${locale}/dashboard`);

  const t = await getTranslations('admin');
  const tc = await getTranslations('common');

  const [rows, byEngine] = await Promise.all([
    db
      .select({ log: aiLogs, userName: users.name })
      .from(aiLogs)
      .leftJoin(users, eq(aiLogs.userId, users.id))
      .orderBy(desc(aiLogs.createdAt))
      .limit(80),
    db.select({ engine: aiLogs.engine, n: sql<number>`count(*)` }).from(aiLogs).groupBy(aiLogs.engine),
  ]);

  return (
    <div className="flex flex-col gap-4">
      <AdminPageHeader
        title={t('aiLogs')}
        description={
          bn
            ? 'গোপনীয়তার জন্য নাগরিকের বার্তার শুধু সংক্ষিপ্ত অংশ (৫০০ অক্ষর) সংরক্ষণ ও দেখানো হয়।'
            : "For privacy, only a 500-character summary of the citizen's message is stored and shown."
        }
        actions={
          <div className="flex flex-wrap gap-1.5">
            {byEngine.map((entry) => (
              <StatusPill key={entry.engine} tone={entry.engine === 'simulated' ? 'info' : 'success'} icon={<Cpu size={12} className="icon" />}>
                {entry.engine}: {Number(entry.n)}
              </StatusPill>
            ))}
          </div>
        }
      />

      {rows.length === 0 ? (
        <EmptyState title={tc('none')} />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-stroke-subtle">
          <table className="w-full min-w-[64rem] border-collapse text-start">
            <thead className="bg-ramp-neutral-50">
              <tr>
                <th scope="col" className={tableHeadCell}>{t('colUpdated')}</th>
                <th scope="col" className={tableHeadCell}>{t('colStatus')}</th>
                <th scope="col" className={tableHeadCell}>{bn ? 'নাগরিকের বার্তা' : 'Citizen message'}</th>
                <th scope="col" className={tableHeadCell}>{bn ? 'উত্তর' : 'Reply'}</th>
                <th scope="col" className={tableHeadCell}>{bn ? 'বিষয়' : 'Topics'}</th>
                <th scope="col" className={`${tableHeadCell} text-end`}>ms</th>
                <th scope="col" className={`${tableHeadCell} text-end`}>%</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ log, userName }) => (
                <tr key={log.id} className="border-t border-stroke-subtle align-top hover:bg-ramp-neutral-50">
                  <td className={`${tableCell} whitespace-nowrap text-text-secondary`}>
                    {formatTimeAgo(log.createdAt, locale as 'bn' | 'en')}
                    <p className="mt-0.5 text-[12px] text-text-tertiary">{userName ?? tc('unknown')}</p>
                  </td>
                  <td className={tableCell}>
                    <div className="flex flex-col items-start gap-1">
                      <StatusPill tone={log.engine === 'simulated' ? 'info' : 'success'}>{log.engine}</StatusPill>
                      <StatusPill tone="neutral">{log.requestType}</StatusPill>
                      {log.groundingFailure ? (
                        <StatusPill tone="error" icon={<AlertTriangle size={12} className="icon" />}>{t('groundingFailures')}</StatusPill>
                      ) : null}
                      {log.error ? <StatusPill tone="error">error</StatusPill> : null}
                    </div>
                  </td>
                  <td className={`${tableCell} max-w-xs text-text-primary`}><p className="clamp-3">{log.inputSummary ?? '—'}</p></td>
                  <td className={`${tableCell} max-w-md text-text-secondary`}><p className="clamp-3">{log.outputSummary ?? '—'}</p></td>
                  <td className={`${tableCell} max-w-52`}>
                    <div className="flex flex-wrap gap-1">
                      {(log.intents ?? []).map((intent) => (
                        <StatusPill key={intent} tone="brand">{intent.replace(/_/g, ' ')}</StatusPill>
                      ))}
                      {log.retrievedChunkIds && log.retrievedChunkIds.length > 0 ? (
                        <StatusPill tone="neutral">{bn ? 'উৎস' : 'sources'}: {log.retrievedChunkIds.length}</StatusPill>
                      ) : null}
                      {log.promptVersion ? <StatusPill tone="neutral">prompt {log.promptVersion}</StatusPill> : null}
                    </div>
                  </td>
                  <td className={`${tableCell} text-end tabular text-text-secondary`}>{log.latencyMs ?? '—'}</td>
                  <td className={`${tableCell} text-end tabular text-text-secondary`}>{log.confidence ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export const dynamic = 'force-dynamic';
