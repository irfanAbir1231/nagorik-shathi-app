import { getTranslations, setRequestLocale } from 'next-intl/server';
import { redirect } from 'next/navigation';
import { getFullSessionOnce as getFullSession } from '@/lib/http/session-cache';
import { IssueForm } from '@/components/issues/IssueForm';
import { PageHeader } from '@/components/layout/PageHeader';

export default async function NewIssuePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  const session = await getFullSession();
  if (!session) redirect(`/${locale}/login`);
  if (!session.profile?.residencyUnionId) redirect(`/${locale}/identity`);

  const t = await getTranslations('issues');

  return (
    <div className="mx-auto flex w-full max-w-form flex-col gap-6">
      <PageHeader title={t('reportIssue')} />
      <IssueForm />
    </div>
  );
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'issues' });
  return { title: t('reportIssue') };
}

export const dynamic = 'force-dynamic';
