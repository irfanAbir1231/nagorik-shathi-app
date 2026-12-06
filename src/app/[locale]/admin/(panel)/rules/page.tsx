import { getTranslations, setRequestLocale } from 'next-intl/server';
import { redirect } from 'next/navigation';
import { desc, eq, and } from 'drizzle-orm';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { db } from '@/lib/db/client';
import { eligibilityRules, opportunities } from '@/lib/db/schema';
import { isStaff } from '@/lib/http/session';
import { getFullSessionOnce } from '@/lib/http/session-cache';
import { collectFields } from '@/lib/domain/rules';
import { fieldLabel } from '@/modules/eligibility/engine';
import { StatusPill, tableCell, tableHeadCell } from '@/components/admin/adminUi';
import { Link } from '@/i18n/navigation';
import { formatDate } from '@/lib/format/dates';
import { AdminPageHeader } from '@/components/admin/AdminPage';

/**
 * Rule inspector — PRD §Feature 20 ("Update Rules") and §77 ("Rule Management").
 *
 * Read-only in this build: rules are PUBLISHED through
 * `POST /api/v1/admin/rules`, which validates the grammar and smoke-tests the
 * rule against synthetic profiles before accepting it. A free-text JSON editor
 * in the browser would let an author save a rule that compiles but can never
 * match anyone, which is the failure mode the smoke test exists to catch.
 * See docs/DEVIATIONS.md §9.
 */
export default async function AdminRulesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const bn = locale === 'bn';

  const session = await getFullSessionOnce();
  if (!session) redirect(`/${locale}/login`);
  if (!isStaff(session.user.role)) redirect(`/${locale}/dashboard`);

  const t = await getTranslations('admin');

  const rows = await db
    .select({
      rule: eligibilityRules,
      opportunityTitle: opportunities.title,
      opportunityTitleBn: opportunities.titleBn,
      opportunitySlug: opportunities.slug,
    })
    .from(eligibilityRules)
    .innerJoin(opportunities, eq(eligibilityRules.opportunityId, opportunities.id))
    .where(and(eq(eligibilityRules.active, true)))
    .orderBy(desc(eligibilityRules.updatedAt))
    .limit(200);

  return (
    <div className="flex flex-col gap-4">
      <AdminPageHeader
        title={t('rules')}
        description={
          bn
            ? 'নিয়ম সরাসরি এখানে সম্পাদনা করা যায় না। নতুন সংস্করণ API-এর মাধ্যমে প্রকাশ করা হয়, যেখানে ব্যাকরণ যাচাই ও কৃত্রিম প্রোফাইল দিয়ে পরীক্ষা করা হয়।'
            : 'Rules are not edited here. A new version is published through the API, where the grammar is validated and the rule is smoke-tested against synthetic profiles first.'
        }
      />

      <div className="overflow-x-auto rounded-xl border border-stroke-subtle">
        <table className="w-full min-w-[60rem] border-collapse text-start">
          <thead className="bg-ramp-neutral-50">
            <tr>
              <th scope="col" className={tableHeadCell}>{t('colProgramme')}</th>
              <th scope="col" className={tableHeadCell}>{t('colStatus')}</th>
              <th scope="col" className={tableHeadCell}>{bn ? 'যেসব তথ্য দেখে সিদ্ধান্ত হয়' : 'Fields this rule reads'}</th>
              <th scope="col" className={tableHeadCell}>{bn ? 'পরীক্ষা' : 'Check'}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ rule, opportunityTitle, opportunityTitleBn, opportunitySlug }) => {
              const fields = [...collectFields(rule.ruleJson.root)];
              const declared = new Set(rule.ruleJson.requiredFields);
              const undeclared = fields.filter((f) => !declared.has(f));

              return (
                <tr key={rule.id} className="border-t border-stroke-subtle align-top hover:bg-ramp-neutral-50">
                  <td className={`${tableCell} max-w-72`}>
                    <Link href={`/opportunities/${opportunitySlug}`} className="text-[13px] font-medium text-text-primary hover:underline clamp-2">
                      {bn ? opportunityTitleBn : opportunityTitle}
                    </Link>
                    <p className="mt-0.5 text-[12px] text-text-secondary">
                      v{rule.version} · {formatDate(rule.updatedAt, locale as 'bn' | 'en')}
                      {rule.authoredBy ? ` · ${rule.authoredBy}` : ''}
                    </p>
                  </td>
                  <td className={tableCell}>
                    <StatusPill tone={rule.reviewedBy ? 'success' : 'warning'}>
                      {rule.reviewedBy ? (bn ? 'পর্যালোচিত' : 'reviewed') : bn ? 'পর্যালোচনা হয়নি' : 'unreviewed'}
                    </StatusPill>
                  </td>
                  <td className={`${tableCell} max-w-sm`}>
                    <div className="flex flex-wrap gap-1.5">
                      {fields.map((field) => (
                        <StatusPill key={field} tone={declared.has(field) ? 'brand' : 'warning'}>
                          {fieldLabel(field)[bn ? 'bn' : 'en']}
                        </StatusPill>
                      ))}
                    </div>
                  </td>
                  <td className={`${tableCell} max-w-md`}>
                    {undeclared.length > 0 ? (
                      <p className="flex items-start gap-1.5 text-[12.5px] text-text-warning">
                        <AlertTriangle size={14} className="icon mt-0.5 shrink-0" aria-hidden="true" />
                        {bn
                          ? `এই তথ্যগুলো পরীক্ষা করা হয় কিন্তু "অবশ্যই দরকার" তালিকায় নেই: ${undeclared.map((f) => fieldLabel(f).bn).join(', ')}। ফলে সিস্টেম এগুলো নিয়ে প্রশ্ন করবে না।`
                          : `Tested but not declared as required: ${undeclared.map((f) => fieldLabel(f).en).join(', ')}. The system will not ask about these.`}
                      </p>
                    ) : (
                      <p className="flex items-center gap-1.5 text-[12.5px] text-text-success">
                        <CheckCircle2 size={14} className="icon shrink-0" aria-hidden="true" />
                        {t('noWarnings')}
                      </p>
                    )}
                    {rule.ruleJson.notes ? (
                      <p className="mt-1.5 text-[12px] text-text-secondary">{bn ? rule.ruleJson.notes.bn : rule.ruleJson.notes.en}</p>
                    ) : null}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export const dynamic = 'force-dynamic';
