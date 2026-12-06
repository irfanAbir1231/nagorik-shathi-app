import type { ReactNode } from 'react';
import { redirect } from 'next/navigation';
import { eq, sql } from 'drizzle-orm';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { db } from '@/lib/db/client';
import { feedback } from '@/lib/db/schema';
import { isStaff } from '@/lib/http/session';
import { getFullSessionOnce } from '@/lib/http/session-cache';
import { SHOW_PROTOTYPE_FEATURES } from '@/lib/config/features';
import { AdminShell, type ShellNavGroup } from '@/components/admin/shell/AdminShell';

/**
 * Layout for every Administration page: its own shell, not the citizen app's.
 *
 * Access is checked three times (middleware, here, and in each page): this is
 * the one that guarantees nothing in the shell renders for a non-staff visitor.
 * It only changes presentation; no page, route or API behaviour moves.
 */
export default async function AdminPanelLayout({
  children,
  params,
}: {
  readonly children: ReactNode;
  readonly params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const session = await getFullSessionOnce();
  if (!session) redirect(`/${locale}/admin/login`);
  if (!isStaff(session.user.role)) redirect(`/${locale}/dashboard`);

  const t = await getTranslations('admin');
  const tp = await getTranslations('adminPortal');
  const tc = await getTranslations('common');
  const tn = await getTranslations('nav');

  const [waiting] = await db
    .select({ n: sql<number>`count(*)` })
    .from(feedback)
    .where(eq(feedback.status, 'new'));

  const groups: ShellNavGroup[] = [
    {
      label: t('shellGroupMain'),
      items: [
        { href: '/admin', label: t('overview'), icon: 'overview' },
        { href: '/admin/candidates', label: tp('navCandidates'), icon: 'candidates' },
        { href: '/admin/users', label: t('users'), icon: 'users' },
        { href: '/admin/programmes', label: t('programmes'), icon: 'programmes' },
        { href: '/admin/organisations', label: t('organizations'), icon: 'organisations' },
      ],
    },
    {
      label: t('shellGroupQuality'),
      items: [
        { href: '/admin/rules', label: t('rules'), icon: 'rules' },
        { href: '/admin/moderation', label: t('moderation'), icon: 'moderation' },
        { href: '/admin/sources', label: tp('navSources'), icon: 'sources' },
      ],
    },
    {
      label: t('shellGroupSystem'),
      items: [
        { href: '/admin/ai-logs', label: t('aiLogs'), icon: 'aiLogs' },
        { href: '/admin/ledger', label: t('ledgerIntegrity'), icon: 'ledger' },
        // Demo-data pages stay hidden until their partners exist (lib/config/features.ts).
        ...(SHOW_PROTOTYPE_FEATURES
          ? ([
              { href: '/admin/civic-roles', label: t('civicRoles'), icon: 'civicRoles' },
              { href: '/admin/sms-outbox', label: t('smsOutbox'), icon: 'smsOutbox' },
            ] as const)
          : []),
      ],
    },
  ];

  return (
    <AdminShell
      groups={groups}
      user={{ name: session.user.name, roleLabel: tp(`role.${session.user.role}`) }}
      bellCount={Number(waiting?.n ?? 0)}
      labels={{
        brand: tc('appName'),
        brandSub: tc('adminName'),
        search: t('shellSearch'),
        searchPlaceholder: t('shellSearchPlaceholder'),
        noResults: t('shellNoResults'),
        collapse: t('shellCollapse'),
        expand: t('shellExpand'),
        openMenu: t('shellMenu'),
        close: t('shellClose'),
        back: t('shellBack'),
        backHint: t('shellBackHint'),
        signOut: t('shellSignOut'),
        signOutFailed: t('shellSignOutFailed'),
        // The count is filled in by the shell; the raw {n} must survive the round trip.
        bell: t.raw('shellBell') as string,
        bellNone: t('shellBellNone'),
        skip: tn('skipToContent'),
      }}
    >
      {children}
    </AdminShell>
  );
}
