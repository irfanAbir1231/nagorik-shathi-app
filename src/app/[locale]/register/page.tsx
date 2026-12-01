import { getTranslations, setRequestLocale } from 'next-intl/server';
import { redirect } from 'next/navigation';
import { AuthFlow } from '@/components/auth/AuthFlow';
import { AuthPageShell } from '@/components/auth/AuthPageShell';
import { EmailRegisterForm } from '@/components/auth/EmailRegisterForm';
import { env } from '@/lib/config/env';

export default async function RegisterPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  // Same order as the app: email sign-up, else SMS sign-up, else the sign-in
  // screen, where "Continue with Google" creates an account.
  if (!env.FIREBASE_API_KEY && !env.OTP_FLOWS) redirect(`/${locale}/login`);

  return <AuthPageShell>{env.FIREBASE_API_KEY ? <EmailRegisterForm /> : <AuthFlow mode="register" />}</AuthPageShell>;
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'auth' });
  return { title: t('signUpTitle') };
}

export const dynamic = 'force-dynamic';
