import { getTranslations, setRequestLocale } from 'next-intl/server';
import { redirect } from 'next/navigation';
import { ShieldCheck, ShieldAlert } from 'lucide-react';
import { isStaff } from '@/lib/http/session';
import { getFullSessionOnce } from '@/lib/http/session-cache';
import { verifyLedgerChain } from '@/modules/ledger/ledger.service';
import { verifyAuditChain } from '@/modules/admin/admin.service';
import { Panel } from '@/components/admin/AdminPage';
import { StatusPill } from '@/components/admin/adminUi';
import { AdminPageHeader } from '@/components/admin/AdminPage';

/**
 * SJ-13/14's payoff, made visible: walks both hash chains independently and
 * reports exactly where either breaks, if it does. Not the public
 * transparency surface SJ-37 asks for (Phase 4) — an internal integrity
 * check for staff.
 */
export default async function AdminLedgerPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  const session = await getFullSessionOnce();
  if (!session) redirect(`/${locale}/login`);
  if (!isStaff(session.user.role)) redirect(`/${locale}/dashboard`);

  const t = await getTranslations('admin');
  const [ledger, auditLog] = await Promise.all([verifyLedgerChain(), verifyAuditChain()]);

  return (
    <div className="flex flex-col gap-4">
      <AdminPageHeader title={t('ledgerIntegrity')} />

      <div className="grid items-start gap-4 xl:grid-cols-2">
        <Panel title={t('financialLedger')}>
          <IntegrityRow intact={ledger.intact} checked={ledger.checked} reason={ledger.reason} brokenAtId={ledger.brokenAtId} />
        </Panel>

        <Panel title={t('auditLogChain')}>
          <IntegrityRow intact={auditLog.intact} checked={auditLog.checked} reason={auditLog.reason} brokenAtId={auditLog.brokenAtId} />
        </Panel>
      </div>
    </div>
  );
}

function IntegrityRow({
  intact,
  checked,
  reason,
  brokenAtId,
}: {
  readonly intact: boolean;
  readonly checked: number;
  readonly reason: string | null;
  readonly brokenAtId: string | null;
}) {
  return (
    <div className="flex items-start gap-3">
      <span
        aria-hidden="true"
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${intact ? 'bg-ramp-success-100 text-text-success' : 'bg-ramp-error-100 text-text-error'}`}
      >
        {intact ? <ShieldCheck size={18} className="icon" /> : <ShieldAlert size={18} className="icon" />}
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-2 text-[14px] font-medium text-text-primary">
          {intact ? `${checked} entries verified: chain intact` : 'Chain broken'}
          <StatusPill tone={intact ? 'success' : 'error'}>{intact ? 'OK' : '!'}</StatusPill>
        </p>
        {!intact ? (
          <p className="mt-1 break-words text-[13px] text-text-error">
            {reason} (entry {brokenAtId})
          </p>
        ) : null}
      </div>
    </div>
  );
}

export const dynamic = 'force-dynamic';
