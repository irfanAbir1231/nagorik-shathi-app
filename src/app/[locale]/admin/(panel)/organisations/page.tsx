import { getTranslations, setRequestLocale } from 'next-intl/server';
import { redirect } from 'next/navigation';
import { asc, sql } from 'drizzle-orm';
import { ExternalLink, Phone } from 'lucide-react';
import { db } from '@/lib/db/client';
import { organizations, opportunities } from '@/lib/db/schema';
import { isStaff } from '@/lib/http/session';
import { getFullSessionOnce } from '@/lib/http/session-cache';
import { StatusPill, tableCell, tableHeadCell } from '@/components/admin/adminUi';
import { Num } from '@/components/primitives/Money';
import { AdminPageHeader } from '@/components/admin/AdminPage';

/** Organisation register — PRD §Feature 20 ("Manage Organizations"). */
export default async function AdminOrganisationsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const bn = locale === 'bn';

  const session = await getFullSessionOnce();
  if (!session) redirect(`/${locale}/login`);
  if (!isStaff(session.user.role)) redirect(`/${locale}/dashboard`);

  const t = await getTranslations('admin');
  const tt = await getTranslations('trust');

  const rows = await db
    .select({
      organization: organizations,
      programmeCount: sql<number>`(SELECT count(*) FROM ${opportunities} WHERE ${opportunities.organizationId} = ${organizations.id})`,
    })
    .from(organizations)
    .orderBy(asc(organizations.name));

  return (
    <div className="flex flex-col gap-4">
      <AdminPageHeader title={t('organizations')} description={<Num value={rows.length} />} />

      <div className="overflow-x-auto rounded-xl border border-stroke-subtle">
        <table className="w-full min-w-[60rem] border-collapse text-start">
          <thead className="bg-ramp-neutral-50">
            <tr>
              <th scope="col" className={tableHeadCell}>{t('organizations')}</th>
              <th scope="col" className={tableHeadCell}>{t('colCategory')}</th>
              <th scope="col" className={tableHeadCell}>{t('colStatus')}</th>
              <th scope="col" className={tableHeadCell}>{t('colVerification')}</th>
              <th scope="col" className={tableHeadCell}>{bn ? 'যোগাযোগ' : 'Contact'}</th>
              <th scope="col" className={`${tableHeadCell} text-end`}>{t('programmes')}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ organization, programmeCount }) => (
              <tr key={organization.id} className="border-t border-stroke-subtle align-middle hover:bg-ramp-neutral-50">
                <td className={`${tableCell} max-w-md`}>
                  <p className="text-[13px] font-medium text-text-primary">{bn ? organization.nameBn : organization.name}</p>
                  <p className="mt-0.5 text-[12px] text-text-secondary clamp-2">{bn ? organization.descriptionBn : organization.description}</p>
                </td>
                <td className={tableCell}><StatusPill tone="neutral">{organization.type.replace(/_/g, ' ')}</StatusPill></td>
                {/* `verified` (is the entity real) is distinct from verificationStatus
                    (are its details checked). Both shown. */}
                <td className={tableCell}>
                  <StatusPill tone={organization.verified ? 'success' : 'warning'}>
                    {organization.verified ? (bn ? 'সংস্থা যাচাইকৃত' : 'Entity verified') : bn ? 'সংস্থা যাচাই হয়নি' : 'Entity unverified'}
                  </StatusPill>
                </td>
                <td className={tableCell}>
                  <StatusPill tone={organization.verificationStatus === 'verified' ? 'success' : 'warning'}>
                    {organization.verificationStatus === 'verified' ? tt('verified') : tt('unverifiedSample')}
                  </StatusPill>
                </td>
                <td className={tableCell}>
                  <div className="flex flex-col gap-0.5">
                    {organization.website ? (
                      <a
                        href={organization.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-[12.5px] text-text-link hover:underline"
                      >
                        <ExternalLink size={13} className="icon" aria-hidden="true" />
                        {organization.website.replace(/^https?:\/\//, '')}
                      </a>
                    ) : null}
                    {organization.contactPhone ? (
                      <a href={`tel:${organization.contactPhone}`} className="inline-flex items-center gap-1.5 text-[12.5px] tabular text-text-link hover:underline">
                        <Phone size={13} className="icon" aria-hidden="true" />
                        {organization.contactPhone}
                      </a>
                    ) : null}
                    {!organization.website && !organization.contactPhone ? <span className="text-text-tertiary">—</span> : null}
                  </div>
                </td>
                <td className={`${tableCell} text-end tabular`}><Num value={Number(programmeCount)} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export const dynamic = 'force-dynamic';
