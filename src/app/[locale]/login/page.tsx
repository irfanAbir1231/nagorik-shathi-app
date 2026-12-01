import { getTranslations, setRequestLocale } from 'next-intl/server';
import { AuthFlow } from '@/components/auth/AuthFlow';
import { AuthPageShell } from '@/components/auth/AuthPageShell';
import { SignInForm } from '@/components/auth/SignInForm';
import { env } from '@/lib/config/env';

export default async function LoginPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ next?: string; method?: string }>;
}) {
  const { locale } = await params;
  const { next, method } = await searchParams;
  setRequestLocale(locale);

  return (
    <AuthPageShell>
      {env.OTP_FLOWS && method === 'code' ? (
        <AuthFlow mode="login" {...(next ? { nextPath: next } : {})} />
      ) : (
        <SignInForm
          {...(next ? { nextPath: next } : {})}
          // The client ID is public: it is also built into the app.
          googleClientId={env.GOOGLE_CLIENT_ID ?? null}
          emailEnabled={Boolean(env.FIREBASE_API_KEY)}
          otpFlows={env.OTP_FLOWS}
        />
      )}
    </AuthPageShell>
  );
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'auth' });
  return { title: t('signInTitle') };
}

export const dynamic = 'force-dynamic';
