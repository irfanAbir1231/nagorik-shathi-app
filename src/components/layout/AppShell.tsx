'use client';

import { Suspense, use, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { useLinkStatus } from 'next/link';
import { useTranslations } from 'next-intl';
import {
  Home, MessageCircle, LayoutGrid, CalendarDays, Bookmark,
  Bell, User, Settings, Shield, MapPin, LogOut, HelpCircle, MessageSquareWarning, ShieldCheck,
  Landmark, HandCoins, ClipboardCheck, Users, ChevronDown, Menu, X,
} from 'lucide-react';
import { Link, usePathname } from '@/i18n/navigation';
import { cn } from '@/lib/utils/cn';
import { LocaleSwitcher } from './LocaleSwitcher';
import { VoiceButton } from '@/components/voice/VoiceButton';
import { VoiceSheet } from '@/components/voice/VoiceSheet';
import { useVoice, useVoiceActions } from '@/components/providers/VoiceProvider';
import { usePreferences } from '@/components/providers/PreferencesProvider';
import { TEXT_SCALES, type UserRole, type CivicRole } from '@/lib/domain/enums';

/**
 * App shell — BDS §5.3 and §57.
 *
 * Bottom navigation on mobile, sidebar on desktop. Five bottom-nav items
 * maximum (§1.1 law 12), and the hamburger menu is banned outright (§9.5) —
 * a first-time user does not recognise it, and it hides the entire information
 * architecture behind a glyph.
 *
 * The active item carries THREE redundant cues per §9.4: a filled icon, brand
 * text colour, and a 3 dp indicator. Filled-versus-outlined alone fails for
 * low-vision users.
 */

import { SHOW_NEARBY, SHOW_PROTOTYPE_FEATURES } from '@/lib/config/features';

interface NavItem {
  readonly href: string;
  readonly labelKey: string;
  readonly icon: typeof Home;
  readonly badge?: number;
}

const PRIMARY_NAV: readonly NavItem[] = [
  { href: '/dashboard', labelKey: 'home', icon: Home },
  { href: '/chat', labelKey: 'chat', icon: MessageCircle },
  { href: '/opportunities', labelKey: 'opportunities', icon: LayoutGrid },
  ...(SHOW_NEARBY ? [{ href: '/nearby', labelKey: 'nearby', icon: MapPin } as NavItem] : []),
  { href: '/timeline', labelKey: 'timeline', icon: CalendarDays },
  { href: '/saved', labelKey: 'saved', icon: Bookmark },
];

/** Demo-data features: shown only when SHOW_PROTOTYPE_FEATURES is on. */
const PROTOTYPE_NAV: readonly NavItem[] = [
  { href: '/issues', labelKey: 'issues', icon: MessageSquareWarning },
  { href: '/budget', labelKey: 'budget', icon: Landmark },
  { href: '/entitlements', labelKey: 'entitlements', icon: HandCoins },
  { href: '/identity', labelKey: 'identity', icon: ShieldCheck },
];

const SECONDARY_NAV: readonly NavItem[] = [
  ...(SHOW_PROTOTYPE_FEATURES ? PROTOTYPE_NAV : []),
  { href: '/notifications', labelKey: 'notifications', icon: Bell },
  { href: '/profile', labelKey: 'profile', icon: User },
  { href: '/settings', labelKey: 'settings', icon: Settings },
];

export interface AppShellProps {
  readonly children: ReactNode;
  readonly userName: string;
  readonly userRole: UserRole;
  /** Phase 3 civic title (SJ-31–34) — governs the "Officer" and "Leader" links. */
  readonly civicRole?: CivicRole;
  /** SJ-27 — true when this account represents a donor organisation. */
  readonly isDonor?: boolean;
  /** Streamed in: the shell paints first and the badge appears when the count arrives. */
  readonly unreadCount?: Promise<number>;
  /** Page title for the mobile app bar. */
  readonly title?: string;
  /** Hide the bottom nav on immersive screens such as the chat composer. */
  readonly hideBottomNav?: boolean;
}

export function AppShell({
  children,
  userName,
  userRole,
  civicRole = 'none',
  isDonor = false,
  unreadCount,
  title,
  hideBottomNav = false,
}: AppShellProps) {
  const t = useTranslations('nav');
  const tv = useTranslations('voice');
  const tc = useTranslations('common');
  const pathname = usePathname();
  const voice = useVoice();
  const { textScale, setTextScale } = usePreferences();
  const { signOut } = useSignOut();

  /**
   * The actions that belong to the whole app rather than to one screen.
   *
   * Sign-out is here because it is the one action that must work from wherever
   * the citizen happens to be — including a screen they cannot read. It carries
   * `confirm: 'always'`, so it runs only after an explicit spoken yes, and on
   * failure the app says so out loud: a voice user never sees the sidebar
   * button's error line, and silently remaining signed in is exactly the outcome
   * they need told.
   *
   * Text size is here for the same reason, and its result is spoken for a
   * sharper one — the citizen asking for bigger text is the one least able to
   * read the screen that would have confirmed it.
   */
  const stepTextScale = (direction: 1 | -1) => {
    const index = TEXT_SCALES.indexOf(textScale);
    const next = TEXT_SCALES[index + direction];

    if (next === undefined) {
      voice.speak(direction === 1 ? tv('textSizeMax') : tv('textSizeMin'));
      return;
    }
    setTextScale(next);
    voice.speak(tv('textSizeNow', { percent: Math.round(next * 100) }));
  };

  useVoiceActions({
    'action.signOut': async () => {
      const ok = await signOut();
      if (!ok) voice.speak(tc('signOutFailed'));
    },
    'action.biggerText': () => stepTextScale(1),
    'action.smallerText': () => stepTextScale(-1),
  });

  const isStaff = userRole === 'moderator' || userRole === 'administrator' || userRole === 'super_admin';
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const tl = useTranslations('landing');

  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);

  // Any navigation closes both menus.
  useEffect(() => {
    setMenuOpen(false);
    setAccountOpen(false);
  }, [pathname]);

  // Escape and a click outside close the account menu.
  useEffect(() => {
    if (!accountOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setAccountOpen(false);
    };
    const onClick = (event: MouseEvent) => {
      if (accountRef.current && !accountRef.current.contains(event.target as Node)) setAccountOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClick);
    };
  }, [accountOpen]);

  /** Links that used to sit in the sidebar's second group, now in the account menu. */
  const accountLinks: { href: string; label: string; icon: typeof Home }[] = [
    { href: '/profile', label: t('profile'), icon: User },
    { href: '/settings', label: t('settings'), icon: Settings },
    ...(SHOW_PROTOTYPE_FEATURES ? PROTOTYPE_NAV.map((i) => ({ href: i.href, label: t(i.labelKey), icon: i.icon })) : []),
    ...(SHOW_PROTOTYPE_FEATURES && civicRole === 'upazila_officer'
      ? [{ href: '/officer', label: t('officer'), icon: ClipboardCheck }]
      : []),
    ...(SHOW_PROTOTYPE_FEATURES && civicRole !== 'none' ? [{ href: '/leader', label: t('leader'), icon: Landmark }] : []),
    ...(SHOW_PROTOTYPE_FEATURES && (civicRole === 'union_chairman' || civicRole === 'union_staff')
      ? [{ href: '/beneficiaries', label: t('beneficiaries'), icon: Users }]
      : []),
    ...(SHOW_PROTOTYPE_FEATURES && isDonor ? [{ href: '/donor', label: t('donor'), icon: HandCoins }] : []),
    ...(isStaff ? [{ href: '/admin', label: t('admin'), icon: Shield }] : []),
  ];

  const bell = (
    <Link
      href="/notifications"
      className={cn(
        'relative inline-flex h-12 w-12 items-center justify-center rounded-pill text-text-primary hover:bg-surface-sunken',
        'focus-visible:outline-3 focus-visible:outline-stroke-focus focus-visible:outline-offset-2',
        isActive('/notifications') && 'bg-surface-brand-subtle text-text-brand',
      )}
    >
      <Bell size={24} className="icon" aria-hidden="true" />
      <span className="sr-only">{t('notifications')}</span>
      {unreadCount ? (
        <Suspense fallback={null}>
          <UnreadBadge count={unreadCount} />
        </Suspense>
      ) : null}
    </Link>
  );

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      {/* Keyboard users must be able to bypass the navigation. */}
      <a
        href="#main"
        className="sr-only-focusable absolute start-4 top-4 z-toast rounded-md bg-surface px-4 py-3 type-label-lg text-text-brand shadow-elev-3"
      >
        {t('skipToContent')}
      </a>

      {/* ------------------------------------------------------ site header */}
      <header className="sticky top-0 z-appbar border-b border-stroke-subtle bg-surface pt-safe">
        <div className="mx-auto flex h-[72px] max-w-[1200px] items-center justify-between gap-3 px-4 md:px-5 lg:px-8">
          <BrandMark />

          <nav aria-label={t('mainNavigation')} className="hidden items-center gap-1 min-[1200px]:flex">
            {PRIMARY_NAV.map((item) => (
              <TopNavLink key={item.href} href={item.href} active={isActive(item.href)} label={t(item.labelKey)} />
            ))}
          </nav>

          <div className="flex items-center gap-1 sm:gap-2">
            <VoiceButton compact />
            {bell}

            {/* Desktop: language + account menu. */}
            <div className="hidden min-[1200px]:flex min-[1200px]:items-center min-[1200px]:gap-2">
              <LocaleSwitcher compact />
              <div ref={accountRef} className="relative">
                <button
                  type="button"
                  aria-haspopup="menu"
                  aria-expanded={accountOpen}
                  onClick={() => setAccountOpen((open) => !open)}
                  className="flex min-h-12 items-center gap-2 rounded-pill border border-stroke-subtle bg-surface py-1 ps-1 pe-3 hover:bg-surface-sunken focus-visible:outline-3 focus-visible:outline-stroke-focus focus-visible:outline-offset-2"
                >
                  <span
                    aria-hidden="true"
                    className="flex h-10 w-10 items-center justify-center rounded-pill bg-surface-brand type-label-md text-text-on-brand"
                  >
                    {userName.trim().charAt(0)}
                  </span>
                  <span className="type-label-md hidden max-w-[9rem] truncate text-text-primary 2xl:block">{userName}</span>
                  <ChevronDown size={18} className="icon text-text-secondary" aria-hidden="true" />
                </button>
                {accountOpen ? (
                  <div
                    role="menu"
                    className="absolute end-0 top-full mt-2 w-72 rounded-xl border border-stroke-subtle bg-surface p-2 shadow-elev-4"
                  >
                    <p className="type-label-md truncate px-3 py-2 text-text-secondary">{userName}</p>
                    {accountLinks.map((item) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          role="menuitem"
                          className="flex min-h-12 items-center gap-3 rounded-md px-3 type-label-lg text-text-primary hover:bg-surface-sunken focus-visible:outline-3 focus-visible:outline-stroke-focus focus-visible:outline-offset-[-3px]"
                        >
                          <Icon size={22} className="icon shrink-0" aria-hidden="true" />
                          {item.label}
                        </Link>
                      );
                    })}
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setAccountOpen(false);
                        voice.showHelp();
                      }}
                      className="flex min-h-12 w-full items-center gap-3 rounded-md px-3 type-label-lg text-text-primary hover:bg-surface-sunken focus-visible:outline-3 focus-visible:outline-stroke-focus focus-visible:outline-offset-[-3px]"
                    >
                      <HelpCircle size={22} className="icon shrink-0" aria-hidden="true" />
                      {tv('helpTitle')}
                    </button>
                    <hr className="my-1 border-stroke-subtle" />
                    <form action="/api/v1/auth/session" method="post">
                      <SignOutButton />
                    </form>
                  </div>
                ) : null}
              </div>
            </div>

            {/* Below 905px: a labelled Menu button (an unlabelled hamburger is banned, BDS §9.5). */}
            <button
              type="button"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={() => setMenuOpen((open) => !open)}
              className="inline-flex min-h-12 items-center gap-2 rounded-pill border border-stroke px-3 type-label-md text-text-primary hover:bg-surface-sunken focus-visible:outline-3 focus-visible:outline-stroke-focus focus-visible:outline-offset-2 min-[1200px]:hidden"
            >
              {menuOpen ? <X size={22} className="icon" aria-hidden="true" /> : <Menu size={22} className="icon" aria-hidden="true" />}
              <span>{t('menu')}</span>
            </button>
          </div>
        </div>

        {menuOpen ? (
          <div id="mobile-menu" className="max-h-[calc(100dvh-72px)] overflow-y-auto border-t border-stroke-subtle bg-surface min-[1200px]:hidden">
            <nav aria-label={t('mainNavigation')} className="mx-auto flex max-w-[1200px] flex-col gap-1 px-4 py-3 md:px-5">
              {PRIMARY_NAV.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'relative flex min-h-14 items-center gap-3 rounded-lg px-3 type-label-lg',
                      active ? 'bg-surface-brand text-text-on-brand' : 'text-text-primary hover:bg-surface-sunken',
                    )}
                  >
                    <Icon size={24} className="icon shrink-0" aria-hidden="true" />
                    {t(item.labelKey)}
                    <LinkPending className="inset-x-4 bg-accent-sun" />
                  </Link>
                );
              })}
              <hr className="my-2 border-stroke-subtle" />
              {accountLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={isActive(item.href) ? 'page' : undefined}
                    className="flex min-h-12 items-center gap-3 rounded-lg px-3 type-label-lg text-text-primary hover:bg-surface-sunken"
                  >
                    <Icon size={22} className="icon shrink-0" aria-hidden="true" />
                    {item.label}
                  </Link>
                );
              })}
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  voice.showHelp();
                }}
                className="flex min-h-12 items-center gap-3 rounded-lg px-3 type-label-lg text-text-primary hover:bg-surface-sunken"
              >
                <HelpCircle size={22} className="icon shrink-0" aria-hidden="true" />
                {tv('helpTitle')}
              </button>
              <div className="py-2">
                <LocaleSwitcher />
              </div>
              <div className="flex items-center gap-3 rounded-lg bg-surface-sunken px-3 py-2">
                <span
                  aria-hidden="true"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-pill bg-surface-brand type-label-md text-text-on-brand"
                >
                  {userName.trim().charAt(0)}
                </span>
                <span className="type-label-md min-w-0 flex-1 truncate text-text-primary">{userName}</span>
                <form action="/api/v1/auth/session" method="post">
                  <SignOutButton compact />
                </form>
              </div>
            </nav>
          </div>
        ) : null}
      </header>

      {/* ------------------------------------------------------------- main */}
      <main id="main" className="mx-auto w-full max-w-[1200px] flex-1 min-h-[calc(100dvh-72px)] px-4 py-8 md:px-5 lg:px-8 lg:py-10">
        {children}
      </main>

      {/* Listening, confirmation, correction, error and help surfaces. */}
      <VoiceSheet />

      {/* ----------------------------------------------------------- footer */}
      <footer className="mt-8 bg-surface-brand py-10 text-white">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-6 px-4 md:px-5 lg:px-8">
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-1">
            {(
              [
                ['/about', 'footerAbout'],
                ['/contact', 'footerContact'],
                ['/support', 'footerSupport'],
                ['/terms', 'footerTerms'],
                ['/privacy', 'footerPrivacy'],
              ] as const
            ).map(([href, key]) => (
              <Link key={href} href={href} className="type-body-md inline-flex min-h-12 items-center underline focus-visible:outline-3 focus-visible:outline-white focus-visible:outline-offset-2">
                {tl(key)}
              </Link>
            ))}
          </nav>
          <div className="border-t border-white/25 pt-6">
            <p className="type-label-lg">{tc('appName')}</p>
            <p className="type-label-md text-white/80">{tc('tagline')}</p>
            <p className="type-label-md mt-2 text-white/80">{tl('productOf')}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function BrandMark() {
  const t = useTranslations('common');
  return (
    <Link
      href="/dashboard"
      className="flex shrink-0 items-center rounded-md focus-visible:outline-3 focus-visible:outline-stroke-focus focus-visible:outline-offset-2"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo-header.webp"
            width={305}
            height={168}
            fetchPriority="high"
            decoding="async" alt={t('appName')} className="h-12 w-auto" />
    </Link>
  );
}

/**
 * Shown inside a link while its page is loading, so a click is acknowledged at
 * once even when the server takes a moment to answer.
 */
function LinkPending({ className }: { readonly className?: string }) {
  const { pending } = useLinkStatus();
  return pending ? (
    <span
      aria-hidden="true"
      className={cn('absolute inset-x-3 bottom-0.5 h-[3px] rounded-pill bg-accent-sun', className)}
    />
  ) : null;
}

function TopNavLink({ href, active, label }: { readonly href: string; readonly active: boolean; readonly label: string }) {
  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'relative inline-flex min-h-12 items-center whitespace-nowrap px-3 type-label-lg min-[1400px]:px-4',
        'focus-visible:outline-3 focus-visible:outline-stroke-focus focus-visible:outline-offset-[-3px]',
        active ? 'text-text-brand' : 'text-text-secondary hover:text-text-primary',
      )}
    >
      {label}
      {active ? <span aria-hidden="true" className="absolute inset-x-4 bottom-1 h-[3px] rounded-pill bg-surface-brand" /> : <LinkPending className="inset-x-4 bottom-1 bg-surface-brand/40" />}
    </Link>
  );
}

/**
 * Ending the session — shared by the sidebar button and the voice command.
 *
 * Two details are deliberate. The redirect is a FULL page load, not a
 * client-side push: it discards the React Query cache along with the cookie, so
 * the next person to pick up a shared phone cannot press Back and read the
 * previous citizen's income, disability status or benefit history out of memory.
 *
 * And a failed revocation does NOT redirect. Landing on the public home page
 * looks exactly like success while the cookie is still live — the most
 * dangerous possible outcome on a shared device. Better to stay put and report
 * the failure than to imply a safety that does not exist.
 */
function useSignOut() {
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  const signOut = useCallback(async () => {
    setPending(true);
    setFailed(false);
    try {
      const response = await fetch('/api/v1/auth/session', {
        method: 'DELETE',
        credentials: 'same-origin',
      });
      if (!response.ok) throw new Error(`sign out ${response.status}`);
      window.location.href = '/';
      return true;
    } catch {
      setPending(false);
      setFailed(true);
      return false;
    }
  }, []);

  return { signOut, pending, failed };
}

function SignOutButton({ compact = false }: { readonly compact?: boolean }) {
  const t = useTranslations('common');
  const { signOut, pending, failed } = useSignOut();

  return (
    <>
      <button
        type="button"
        onClick={() => void signOut()}
        disabled={pending}
        aria-label={compact ? t('signOut') : undefined}
        title={compact ? t('signOut') : undefined}
        className={
          compact
            ? 'flex h-12 w-12 items-center justify-center rounded-pill text-text-secondary hover:bg-surface focus-visible:outline-3 focus-visible:outline-stroke-focus focus-visible:outline-offset-2 disabled:opacity-60'
            : 'flex min-h-12 w-full items-center gap-3 rounded-md px-3 type-label-lg text-text-secondary hover:bg-surface-sunken focus-visible:outline-3 focus-visible:outline-stroke-focus focus-visible:outline-offset-2 disabled:opacity-60'
        }
      >
        <LogOut size={compact ? 22 : 24} className="icon shrink-0" aria-hidden="true" />
        {compact ? null : t('signOut')}
      </button>
      {failed ? (
        <p role="alert" className="px-3 pt-1 type-caption text-text-error">
          {t('signOutFailed')}
        </p>
      ) : null}
    </>
  );
}

function UnreadBadge({ count }: { readonly count: Promise<number> }) {
  const n = use(count);
  if (n <= 0) return null;
  return (
    <span
      className="absolute end-1.5 top-1.5 flex h-5 min-w-5 items-center justify-center rounded-pill bg-ramp-error-600 px-1 type-caption tabular text-white"
    >
      <span aria-hidden="true">{n > 9 ? '9+' : n}</span>
      <span className="sr-only">{` (${n})`}</span>
    </span>
  );
}
