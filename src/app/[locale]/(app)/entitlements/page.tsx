import { getTranslations, setRequestLocale } from 'next-intl/server';
import { redirect } from 'next/navigation';
import { getFullSessionOnce as getFullSession } from '@/lib/http/session-cache';
import { checkMyEntitlementStatus } from '@/modules/entitlements/entitlement.service';
import { Link } from '@/i18n/navigation';
import { Banner } from '@/components/primitives/Banner';
import { EntitlementStatus } from '@/components/entitlements/EntitlementStatus';
import { PageHeader } from '@/components/layout/PageHeader';

export default async function EntitlementsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const bn = locale === 'bn';

  const session = await getFullSession();
  if (!session) redirect(`/${locale}/login`);

  const t = await getTranslations('entitlements');
  const result = await checkMyEntitlementStatus(session.userId);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t('title')} subtitle={t('subtitle')} />

      <div className="mx-auto flex w-full max-w-form flex-col gap-6">

      {result.reason === 'nid_not_verified' ? (
        <>
          <Banner tone="warning" statusWord={bn ? 'যাচাই প্রয়োজন' : 'Verification needed'}>
            {t('needsNid')}
          </Banner>
          <Link
            href="/identity"
            className="inline-flex min-h-14 w-fit items-center justify-center gap-2 rounded-pill bg-surface-brand px-6 type-label-lg text-text-on-brand hover:opacity-90"
          >
            {t('verifyNow')}
          </Link>
        </>
      ) : (
        <EntitlementStatus result={result} />
      )}
      </div>
    </div>
  );
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'entitlements' });
  return { title: t('title') };
}

export const dynamic = 'force-dynamic';
