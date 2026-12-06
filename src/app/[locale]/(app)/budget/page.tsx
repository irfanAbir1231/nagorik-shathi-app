import { getTranslations, setRequestLocale } from 'next-intl/server';
import { redirect } from 'next/navigation';
import { getFullSessionOnce as getFullSession } from '@/lib/http/session-cache';
import { listAllocationsForUnion } from '@/modules/budget/budget.service';
import { isUnionOfficialOf } from '@/modules/civic/roles';
import { Link } from '@/i18n/navigation';
import { Banner } from '@/components/primitives/Banner';
import { BudgetFeed } from '@/components/budget/BudgetFeed';
import { PageHeader } from '@/components/layout/PageHeader';

export default async function BudgetPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const bn = locale === 'bn';

  const session = await getFullSession();
  if (!session) redirect(`/${locale}/login`);

  const t = await getTranslations('budget');
  const unionId = session.profile?.residencyUnionId ?? null;

  if (!unionId) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title={t('title')} />
        <Banner tone="warning" statusWord={bn ? 'যাচাই প্রয়োজন' : 'Verification needed'}>
          {t('needsVerification')}
        </Banner>
        <Link
          href="/identity"
          className="inline-flex min-h-14 w-fit items-center justify-center gap-2 rounded-pill bg-surface-brand px-6 type-label-lg text-text-on-brand hover:opacity-90"
        >
          {bn ? 'এখনই যাচাই করুন' : 'Verify now'}
        </Link>
      </div>
    );
  }

  const items = await listAllocationsForUnion(unionId);
  const canPost = isUnionOfficialOf(session.user, unionId);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t('title')} subtitle={t('subtitle')} />

      <BudgetFeed
        items={items.map(({ allocation, posterName }) => ({
          id: allocation.id,
          projectName: allocation.projectName,
          amount: allocation.amount,
          allocationDate: allocation.allocationDate.toISOString(),
          flagCount: allocation.flagCount,
          escalated: allocation.escalated,
          posterName,
        }))}
        canPost={canPost}
      />
    </div>
  );
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'budget' });
  return { title: t('title') };
}

export const dynamic = 'force-dynamic';
