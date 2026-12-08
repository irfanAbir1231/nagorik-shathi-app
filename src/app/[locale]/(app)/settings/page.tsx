import { Suspense } from 'react';
import { ContentSkeleton } from '@/components/layout/ContentSkeleton';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { redirect } from 'next/navigation';
import { getFullSessionOnce as getFullSession } from '@/lib/http/session-cache';
import { listSessions } from '@/modules/auth/auth.service';
import { SettingsPanel } from '@/components/settings/SettingsPanel';
import { env } from '@/lib/config/env';
import { signInMethod } from '@/modules/auth/identity';
import { SectionIndex } from '@/components/layout/SectionIndex';
import { PageHeader } from '@/components/layout/PageHeader';

async function SettingsContent({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  const session = await getFullSession();
  if (!session) redirect(`/${locale}/login`);

  const t = await getTranslations('settings');
  const tc = await getTranslations('common');
  const sessions = await listSessions(session.userId);

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-10 xl:grid-cols-[220px_minmax(0,1fr)]">
        <SectionIndex
          label={tc('onThisPage')}
          items={[
            { id: 'language', label: tc('language') },
            { id: 'appearance', label: t('appearance') },
            { id: 'accessibility', label: t('accessibility') },
            { id: 'notifications', label: t('notifications') },
            { id: 'sessions', label: t('sessions') },
            { id: 'privacy', label: t('privacy') },
          ]}
        />
        <div className="flex w-full min-w-0 max-w-3xl flex-col gap-6">

      <SettingsPanel
        needsPasswordToDelete={signInMethod(session.user.phone) === 'email'}
        settings={{
          theme: session.settings?.theme ?? 'light',
          textScale: session.settings?.textScale ?? 1,
          numeralSystem: session.settings?.numeralSystem ?? 'latin',
          reduceMotion: session.settings?.reduceMotion ?? false,
          voiceEnabled: session.settings?.voiceEnabled ?? true,
          notifyPush: session.settings?.notifyPush ?? true,
          notifyEmail: session.settings?.notifyEmail ?? false,
          notifySms: session.settings?.notifySms ?? false,
          notifyDeadlines: session.settings?.notifyDeadlines ?? true,
          notifyNewOpportunities: session.settings?.notifyNewOpportunities ?? true,
          notifyProgramUpdates: session.settings?.notifyProgramUpdates ?? true,
        }}
        // The SMS toggle is shown but disabled with a reason when no provider is
        // configured — an enabled switch that silently does nothing would be a lie.
        smsAvailable={Boolean(env.SMS_PROVIDER && env.SMS_API_KEY)}
        emailAvailable={Boolean(env.SMTP_HOST)}
        sessions={sessions.map((s) => ({
          id: s.id,
          userAgent: s.userAgent,
          ip: s.ip,
          createdAt: s.createdAt.toISOString(),
          revokedAt: s.revokedAt ? s.revokedAt.toISOString() : null,
        }))}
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
export default async function SettingsPage(props: React.ComponentProps<typeof SettingsContent>) {
  const { locale } = await props.params;
  setRequestLocale(locale);
  const t = await getTranslations('settings');
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t('title')} />
      <Suspense fallback={<ContentSkeleton />}>
        <div className="fade-soft">
          <SettingsContent {...props} />
        </div>
      </Suspense>
    </div>
  );
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'settings' });
  return { title: t('title') };
}

export const dynamic = 'force-dynamic';
