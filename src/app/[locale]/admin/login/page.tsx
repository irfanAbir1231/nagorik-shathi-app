import { getTranslations, setRequestLocale } from 'next-intl/server';
import { redirect } from 'next/navigation';
import { AuthPageShell } from '@/components/auth/AuthPageShell';
import { SignInForm } from '@/components/auth/SignInForm';
import { Banner } from '@/components/primitives/Banner';
import { Link } from '@/i18n/navigation';
import { env } from '@/lib/config/env';
import { STAFF_ROLES } from '@/lib/domain/enums';
import { getSession } from '@/lib/http/session';

/**
 * Staff sign-in for the Administration area.
 *
 * Reachable without a session (the middleware carves /admin/login out of the
 * /admin guard). A signed-in staff member is sent straight on; a signed-in
 * citizen sees why they cannot enter rather than being bounced to the citizen
 * dashboard with no explanation. Authorisation is still enforced by the
 * middleware and the /admin layout: this page only changes where people start.
 */
export default async function AdminLoginPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ next?: string }>;
}) {
  const { locale } = await params;
  const { next } = await searchParams;
  setRequestLocale(locale);

  const [session, t] = await Promise.all([getSession(), getTranslations('auth')]);
  const isStaff = session ? STAFF_ROLES.includes(session.role) : false;
  if (isStaff) redirect(`/${locale}/admin`);

  return (
    <AuthPageShell admin>
      {session ? (
        <div className="flex w-full flex-col gap-4">
          <Banner tone="warning" statusWord={t('adminSignInTitle')}>
            {t('adminNotStaff')}
          </Banner>
          <Link href="/dashboard" className="type-label-lg inline-flex min-h-12 items-center text-text-link underline">
            {t('adminBackToApp')}
          </Link>
        </div>
      ) : (
        <SignInForm
          variant="admin"
          {...(next ? { nextPath: next } : {})}
          googleClientId={null}
          emailEnabled={Boolean(env.FIREBASE_API_KEY)}
          otpFlows={false}
        />
      )}
    </AuthPageShell>
  );
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'auth' });
  return { title: t('adminSignInTitle'), robots: { index: false, follow: false } };
}

export const dynamic = 'force-dynamic';
