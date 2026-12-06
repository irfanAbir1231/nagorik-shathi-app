import { publicPhone } from '@/modules/auth/identity';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { redirect } from 'next/navigation';
import { desc, ne } from 'drizzle-orm';
import { db } from '@/lib/db/client';
import { users, donorOrganizations, donorFundingScopes } from '@/lib/db/schema';
import { isStaff, canManageUsers } from '@/lib/http/session';
import { getFullSessionOnce } from '@/lib/http/session-cache';
import { listUnions } from '@/modules/identity/identity.service';
import { CivicRoleAssignment } from '@/components/admin/CivicRoleAssignment';
import { DonorOrgManager } from '@/components/admin/DonorOrgManager';
import { Section } from '@/components/primitives/Card';
import { AdminPageHeader } from '@/components/admin/AdminPage';

/** SJ-31–34 — assigning who holds which civic title, and for which place. */
export default async function AdminCivicRolesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  const session = await getFullSessionOnce();
  if (!session) redirect(`/${locale}/login`);
  if (!isStaff(session.user.role)) redirect(`/${locale}/dashboard`);

  const t = await getTranslations('admin');

  const [rows, unions, donorOrgRows, donorScopeRows] = await Promise.all([
    db
      .select({
        id: users.id,
        name: users.name,
        phone: users.phone,
        civicRole: users.civicRole,
        civicUnionId: users.civicUnionId,
        civicUpazila: users.civicUpazila,
        civicDistrict: users.civicDistrict,
        donorOrgId: users.donorOrgId,
      })
      .from(users)
      .where(ne(users.role, 'super_admin'))
      .orderBy(desc(users.createdAt))
      .limit(150),
    listUnions(),
    db.select().from(donorOrganizations),
    db.select().from(donorFundingScopes),
  ]);

  const donorOrgs = donorOrgRows.map((org) => ({
    id: org.id,
    name: org.name,
    nameBn: org.nameBn,
    programCodes: donorScopeRows.filter((s) => s.donorOrgId === org.id).map((s) => s.programCode),
  }));

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader title={t('civicRoles')} />

      <CivicRoleAssignment
        items={rows.map((r) => ({ ...r, phone: publicPhone(r.phone) }))}
        unions={unions.map((u) => ({ id: u.id, name: u.name, nameBn: u.nameBn }))}
        donorOrgs={donorOrgs.map((d) => ({ id: d.id, name: d.name }))}
        canManage={canManageUsers(session.user.role)}
      />

      <Section title={t('donorOrgs')}>
        <DonorOrgManager items={donorOrgs} canManage={canManageUsers(session.user.role)} />
      </Section>
    </div>
  );
}

export const dynamic = 'force-dynamic';
