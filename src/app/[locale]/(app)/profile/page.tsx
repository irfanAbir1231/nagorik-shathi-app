import { Suspense } from 'react';
import { ContentSkeleton } from '@/components/layout/ContentSkeleton';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { redirect } from 'next/navigation';
import { getFullSessionOnce as getFullSession } from '@/lib/http/session-cache';
import { toEligibilityProfile, profileCompleteness } from '@/modules/eligibility/profile-mapper';
import { ProfileForm } from '@/components/profile/ProfileForm';
import { SectionIndex } from '@/components/layout/SectionIndex';
import { PageHeader } from '@/components/layout/PageHeader';

async function ProfileContent({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  const session = await getFullSession();
  if (!session) redirect(`/${locale}/login`);

  const t = await getTranslations('profile');
  const tc = await getTranslations('common');
  const profile = session.profile;
  const completeness = profileCompleteness(toEligibilityProfile({ user: session.user, profile }));

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-10 xl:grid-cols-[220px_minmax(0,1fr)]">
        <SectionIndex
          label={tc('onThisPage')}
          items={[
            { id: 'personal', label: t('sectionPersonal') },
            { id: 'location', label: t('sectionLocation') },
            { id: 'work', label: t('sectionWork') },
            { id: 'education', label: t('sectionEducation') },
            { id: 'family', label: t('sectionFamily') },
            { id: 'land', label: t('sectionLand') },
            { id: 'health', label: t('sectionHealth') },
            { id: 'documents', label: t('sectionDocuments') },
          ]}
        />
        <div className="flex w-full min-w-0 max-w-3xl flex-col gap-6">

      <ProfileForm
        initialCompleteness={completeness}
        user={{
          name: session.user.name,
          email: session.user.email,
          district: session.user.district,
        }}
        profile={
          profile
            ? {
                dateOfBirth: profile.dateOfBirth ? profile.dateOfBirth.toISOString() : null,
                statedAge: profile.statedAge,
                gender: profile.gender,
                occupation: profile.occupation,
                monthlyIncome: profile.monthlyIncome,
                maritalStatus: profile.maritalStatus,
                education: profile.education,
                cgpa: profile.cgpa,
                university: profile.university,
                department: profile.department,
                hasDisability: profile.hasDisability,
                disabilityType: profile.disabilityType,
                householdSize: profile.householdSize,
                dependents: profile.dependents,
                district: profile.district,
                landOwnershipDecimals: profile.landOwnershipDecimals,
                isStudent: profile.isStudent,
                hasBusiness: profile.hasBusiness,
                farmSizeDecimals: profile.farmSizeDecimals,
                crops: profile.crops,
                isPregnant: profile.isPregnant,
                medicalConditions: profile.medicalConditions,
                shareHealthData: profile.shareHealthData,
                hasNid: profile.hasNid,
                hasBankAccount: profile.hasBankAccount,
                isFreedomFighterFamily: profile.isFreedomFighterFamily,
              }
            : null
        }
      />
        </div>
      </div>
    </div>
  );
}

/**
 * The title block is drawn immediately; only the data below it waits, behind a
 * skeleton, so changing page never shows a blank screen.
 */
export default async function ProfilePage(props: React.ComponentProps<typeof ProfileContent>) {
  const { locale } = await props.params;
  setRequestLocale(locale);
  const t = await getTranslations('profile');
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t('title')} subtitle={t('subtitle')} />
      <Suspense fallback={<ContentSkeleton />}>
        <div className="fade-soft">
          <ProfileContent {...props} />
        </div>
      </Suspense>
    </div>
  );
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'profile' });
  return { title: t('title') };
}

export const dynamic = 'force-dynamic';
