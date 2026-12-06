'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Bell, Building2, ChevronRight, ChevronsLeft, ChevronsRight, Cpu, Database, Globe, Inbox, Landmark,
  LayoutDashboard, LogOut, Menu, MessageSquare, MessageSquareWarning, Scale, Search, ShieldCheck, Sparkles, Users, X,
} from 'lucide-react';
import { Link, usePathname, useRouter } from '@/i18n/navigation';
import { LocaleSwitcher } from '@/components/layout/LocaleSwitcher';

/**
 * The Administration shell, at the reference admin's proportions: a 248 px
 * sidebar (brand card, search, grouped menu, bottom card), a white panel with the
 * page title in its top bar. Colours are the Nagorik Shathi web's: deep blue,
 * sun yellow, cream. Sizes come from the `.admin-ui` scale in globals.css.
 */

const ICONS = {
  overview: LayoutDashboard,
  candidates: Inbox,
  users: Users,
  programmes: Database,
  organisations: Building2,
  rules: Scale,
  moderation: MessageSquareWarning,
  sources: Globe,
  aiLogs: Cpu,
  ledger: ShieldCheck,
  civicRoles: Landmark,
  smsOutbox: MessageSquare,
} as const;

export type NavIcon = keyof typeof ICONS;

export interface ShellNavItem {
  readonly href: string;
  readonly label: string;
  readonly icon: NavIcon;
  /** A small count shown at the end of the row (items waiting). */
  readonly badge?: number;
}
export interface ShellNavGroup {
  readonly label: string;
  readonly items: readonly ShellNavItem[];
}
export interface ShellLabels {
  readonly brand: string;
  readonly brandSub: string;
  readonly search: string;
  readonly searchPlaceholder: string;
  readonly noResults: string;
  readonly collapse: string;
  readonly expand: string;
  readonly openMenu: string;
  readonly close: string;
  readonly back: string;
  readonly backHint: string;
  readonly signOut: string;
  readonly signOutFailed: string;
  readonly bell: string;
  readonly bellNone: string;
  readonly skip: string;
}

const RING = 'focus-visible:outline-2 focus-visible:outline-stroke-focus focus-visible:outline-offset-2';
const ICON_BUTTON = `relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-stroke-default bg-surface text-text-secondary hover:bg-surface-sunken ${RING}`;

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? '') : '')).toUpperCase() || '·';
}

function useSignOut() {
  const [failed, setFailed] = useState(false);
  const [pending, setPending] = useState(false);
  const signOut = useCallback(async () => {
    setPending(true);
    setFailed(false);
    try {
      const response = await fetch('/api/v1/auth/session', { method: 'DELETE', credentials: 'same-origin' });
      if (!response.ok) throw new Error(String(response.status));
      window.location.href = '/';
    } catch {
      setPending(false);
      setFailed(true);
    }
  }, []);
  return { signOut, pending, failed };
}

export function AdminShell({
  groups,
  user,
  bellCount,
  labels,
  children,
}: {
  readonly groups: readonly ShellNavGroup[];
  readonly user: { readonly name: string; readonly roleLabel: string };
  readonly bellCount: number;
  readonly labels: ShellLabels;
  readonly children: ReactNode;
}) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [palette, setPalette] = useState(false);

  const isActive = (href: string) => (href === '/admin' ? pathname === '/admin' : pathname.startsWith(href));
  const current = groups.flatMap((g) => g.items).filter((i) => isActive(i.href)).sort((a, b) => b.href.length - a.href.length)[0];

  useEffect(() => setDrawer(false), [pathname]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPalette(true);
      }
      if (event.key === 'Escape') setDrawer(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="admin-ui flex min-h-screen gap-3 bg-canvas p-3">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-surface focus:px-4 focus:py-2"
      >
        {labels.skip}
      </a>

      {/* ------------------------------------------------ desktop sidebar */}
      <aside
        className={`sticky top-3 hidden h-[calc(100vh-1.5rem)] shrink-0 flex-col rounded-[14px] border border-stroke-subtle bg-ramp-neutral-50 transition-[width] duration-moderate xl:flex ${collapsed ? 'w-[4.5rem]' : 'w-[15.5rem]'}`}
      >
        <SidebarBody
          groups={groups}
          labels={labels}
          collapsed={collapsed}
          isActive={isActive}
          bellCount={bellCount}
          onToggle={() => setCollapsed((c) => !c)}
          onSearch={() => setPalette(true)}
        />
      </aside>

      {/* ---------------------------------------------------- mobile drawer */}
      {drawer ? (
        <div className="fixed inset-0 z-50 xl:hidden">
          <button type="button" aria-label={labels.close} className="absolute inset-0 bg-black/50" onClick={() => setDrawer(false)} />
          <aside className="relative flex h-full w-[17rem] max-w-[85vw] flex-col bg-ramp-neutral-50 shadow-elev-4">
            <SidebarBody
              groups={groups}
              labels={labels}
              collapsed={false}
              isActive={isActive}
              bellCount={bellCount}
              onClose={() => setDrawer(false)}
              onSearch={() => {
                setDrawer(false);
                setPalette(true);
              }}
            />
          </aside>
        </div>
      ) : null}

      {/* ------------------------------------------------------- main panel */}
      <div className="flex min-w-0 flex-1 flex-col rounded-[14px] border border-stroke-subtle bg-surface">
        <header className="flex h-[3.75rem] shrink-0 items-center justify-between gap-3 border-b border-stroke-subtle px-5 md:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button type="button" aria-label={labels.openMenu} onClick={() => setDrawer(true)} className={`${ICON_BUTTON} xl:hidden`}>
              <Menu size={18} className="icon" aria-hidden="true" />
            </button>
            <p className="min-w-0 truncate type-heading-lg text-text-primary">{current?.label ?? labels.brandSub}</p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/admin/moderation"
              aria-label={bellCount > 0 ? labels.bell.replace('{n}', String(bellCount)) : labels.bellNone}
              className={ICON_BUTTON}
            >
              <Bell size={18} className="icon" aria-hidden="true" />
              {bellCount > 0 ? (
                <span className="absolute -end-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-surface-brand px-1 text-[10px] font-semibold leading-none tabular text-text-on-brand">
                  {bellCount > 99 ? '99+' : bellCount}
                </span>
              ) : null}
            </Link>
            <LocaleSwitcher compact />
            <div className="hidden h-9 items-center gap-2 rounded-lg border border-stroke-default ps-1 pe-3 lg:flex">
              <span aria-hidden="true" className="flex h-7 w-7 items-center justify-center rounded-md bg-surface-brand text-[11px] font-semibold text-text-on-brand">
                {initials(user.name)}
              </span>
              <span className="max-w-36 truncate text-[13px] font-medium text-text-primary">{user.name}</span>
              <span className="rounded-[6px] bg-surface-sunken px-1.5 py-0.5 text-[11px] font-medium text-text-secondary">{user.roleLabel}</span>
            </div>
          </div>
        </header>

        <main id="main" className="min-w-0 flex-1 p-5 md:p-6">
          {children}
        </main>
      </div>

      <CommandPalette open={palette} onClose={() => setPalette(false)} groups={groups} labels={labels} />
    </div>
  );
}

/* ----------------------------------------------------------------- sidebar */

function SidebarBody({
  groups,
  labels,
  collapsed,
  isActive,
  bellCount,
  onToggle,
  onClose,
  onSearch,
}: {
  readonly groups: readonly ShellNavGroup[];
  readonly labels: ShellLabels;
  readonly collapsed: boolean;
  readonly isActive: (href: string) => boolean;
  readonly bellCount: number;
  readonly onToggle?: () => void;
  readonly onClose?: () => void;
  readonly onSearch: () => void;
}) {
  const { signOut, pending, failed } = useSignOut();
  const row = `flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-[14px] font-medium ${collapsed ? 'justify-center' : ''} ${RING}`;

  return (
    <>
      <div className="p-3 pb-2">
        <div className="flex items-center gap-2 rounded-[10px] border border-stroke-subtle bg-surface p-2 shadow-[0_1px_2px_rgb(0_0_0/0.04)]">
          <Link href="/admin" className={`flex min-w-0 flex-1 items-center gap-2.5 rounded-md ${RING}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icon.png" alt="" className="h-8 w-8 shrink-0 rounded-lg bg-surface-brand-subtle object-contain p-0.5" />
            {!collapsed ? (
              <span className="min-w-0 leading-tight">
                <span className="block truncate text-[14px] font-semibold text-text-primary">{labels.brand}</span>
                <span className="block truncate text-[12px] text-text-secondary">{labels.brandSub}</span>
              </span>
            ) : (
              <span className="sr-only">{labels.brand}</span>
            )}
          </Link>
          {onClose ? (
            <button type="button" onClick={onClose} aria-label={labels.close} className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-text-secondary hover:bg-surface-sunken ${RING}`}>
              <X size={16} className="icon" aria-hidden="true" />
            </button>
          ) : null}
          {onToggle && !collapsed ? (
            <button type="button" onClick={onToggle} aria-label={labels.collapse} className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-text-secondary hover:bg-surface-sunken ${RING}`}>
              <ChevronsLeft size={16} className="icon" aria-hidden="true" />
            </button>
          ) : null}
        </div>
        {onToggle && collapsed ? (
          <button type="button" onClick={onToggle} aria-label={labels.expand} className={`mt-2 flex h-8 w-full items-center justify-center rounded-lg text-text-secondary hover:bg-surface-sunken ${RING}`}>
            <ChevronsRight size={16} className="icon" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <div className="px-3">
        <button
          type="button"
          onClick={onSearch}
          aria-label={labels.search}
          className={`flex h-9 w-full items-center gap-2 rounded-lg bg-ramp-neutral-100 px-3 text-[13px] text-text-tertiary hover:bg-ramp-neutral-200 ${collapsed ? 'justify-center px-0' : ''} ${RING}`}
        >
          <Search size={16} className="icon shrink-0" aria-hidden="true" />
          {!collapsed ? (
            <>
              <span className="min-w-0 flex-1 truncate text-start">{labels.search}</span>
              <kbd className="rounded-[5px] bg-surface px-1.5 text-[11px] font-medium text-text-secondary shadow-[0_0_0_1px_rgb(0_0_0/0.06)]">Ctrl</kbd>
              <kbd className="rounded-[5px] bg-surface px-1.5 text-[11px] font-medium text-text-secondary shadow-[0_0_0_1px_rgb(0_0_0/0.06)]">K</kbd>
            </>
          ) : null}
        </button>
      </div>

      <nav aria-label={labels.brandSub} className="mt-4 min-h-0 flex-1 overflow-y-auto px-3 pb-3">
        {groups.map((group) => (
          <div key={group.label} className="mt-5 first:mt-0">
            {!collapsed ? (
              <p className="px-2.5 pb-1.5 text-[11px] font-medium uppercase tracking-[0.06em] text-text-tertiary">{group.label}</p>
            ) : (
              <hr className="mx-2 mb-2 border-stroke-subtle" />
            )}
            <ul className="flex flex-col gap-0.5">
              {group.items.map((item) => {
                const Icon = ICONS[item.icon];
                const active = isActive(item.href);
                const badge = item.href === '/admin/moderation' ? bellCount : (item.badge ?? 0);
                return (
                  <li key={item.href} className="relative">
                    {active ? <span aria-hidden="true" className="absolute -start-3 top-2 h-5 w-[3px] rounded-e-full bg-surface-brand" /> : null}
                    <Link
                      href={item.href}
                      aria-current={active ? 'page' : undefined}
                      title={collapsed ? item.label : undefined}
                      className={`${row} ${
                        active
                          ? 'bg-surface font-semibold text-text-primary shadow-[0_1px_2px_rgb(0_0_0/0.08),0_0_0_1px_rgb(0_0_0/0.04)]'
                          : 'text-text-secondary hover:bg-ramp-neutral-100 hover:text-text-primary'
                      }`}
                    >
                      <Icon size={16} className="icon shrink-0" aria-hidden="true" />
                      {!collapsed ? (
                        <>
                          <span className="min-w-0 flex-1 truncate">{item.label}</span>
                          {badge > 0 ? (
                            <span className="rounded-[6px] bg-ramp-neutral-200 px-1.5 text-[11px] font-medium leading-5 tabular text-text-secondary">{badge}</span>
                          ) : null}
                        </>
                      ) : (
                        <span className="sr-only">{item.label}</span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="flex flex-col gap-1 p-3">
        <button
          type="button"
          onClick={() => void signOut()}
          disabled={pending}
          title={collapsed ? labels.signOut : undefined}
          className={`${row} text-text-secondary hover:bg-ramp-neutral-100 hover:text-text-primary disabled:opacity-60`}
        >
          <LogOut size={16} className="icon shrink-0" aria-hidden="true" />
          {!collapsed ? <span className="truncate">{labels.signOut}</span> : <span className="sr-only">{labels.signOut}</span>}
        </button>
        {failed ? (
          <p role="alert" className="px-2.5 text-[12px] text-text-error">
            {labels.signOutFailed}
          </p>
        ) : null}

        <Link
          href="/nagorik-shathi"
          title={collapsed ? labels.back : undefined}
          className={`mt-1 flex items-center gap-2.5 rounded-[10px] border border-stroke-subtle bg-surface p-2.5 shadow-[0_1px_2px_rgb(0_0_0/0.04)] hover:bg-surface-sunken ${collapsed ? 'justify-center' : ''} ${RING}`}
        >
          <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent-sun text-ramp-neutral-900">
            <Sparkles size={16} className="icon" />
          </span>
          {!collapsed ? (
            <>
              <span className="min-w-0 flex-1 leading-tight">
                <span className="block truncate text-[13px] font-semibold text-text-primary">{labels.back}</span>
                <span className="block truncate text-[12px] text-text-secondary">{labels.backHint}</span>
              </span>
              <ChevronRight size={16} className="icon shrink-0 text-text-secondary" aria-hidden="true" />
            </>
          ) : (
            <span className="sr-only">{labels.back}</span>
          )}
        </Link>
      </div>
    </>
  );
}

/* --------------------------------------------------------- page search */

function CommandPalette({
  open,
  onClose,
  groups,
  labels,
}: {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly groups: readonly ShellNavGroup[];
  readonly labels: ShellLabels;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(0);

  const all = groups.flatMap((g) => g.items.map((item) => ({ ...item, group: g.label })));
  const results = all.filter((item) => `${item.label} ${item.group}`.toLowerCase().includes(query.trim().toLowerCase()));

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setQuery('');
      setIndex(0);
      dialog.showModal();
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const go = (href: string) => {
    onClose();
    router.push(href as '/admin');
  };

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === ref.current) onClose();
      }}
      aria-label={labels.search}
      className="admin-ui m-auto mt-[12vh] w-[min(34rem,92vw)] rounded-xl border border-stroke-subtle bg-surface p-0 shadow-elev-4 backdrop:bg-black/40"
    >
      <div className="flex items-center gap-3 border-b border-stroke-subtle px-4">
        <Search size={16} className="icon shrink-0 text-text-secondary" aria-hidden="true" />
        <input
          autoFocus
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setIndex(0);
          }}
          onKeyDown={(event) => {
            if (event.key === 'ArrowDown') {
              event.preventDefault();
              setIndex((i) => Math.min(results.length - 1, i + 1));
            } else if (event.key === 'ArrowUp') {
              event.preventDefault();
              setIndex((i) => Math.max(0, i - 1));
            } else if (event.key === 'Enter' && results[index]) {
              event.preventDefault();
              go(results[index]!.href);
            }
          }}
          placeholder={labels.searchPlaceholder}
          aria-label={labels.search}
          className="h-12 min-w-0 flex-1 bg-transparent text-[14px] text-text-primary placeholder:text-text-tertiary focus:outline-none"
        />
        <button type="button" onClick={onClose} aria-label={labels.close} className={`flex h-7 w-7 items-center justify-center rounded-md hover:bg-surface-sunken ${RING}`}>
          <X size={16} className="icon" aria-hidden="true" />
        </button>
      </div>
      <ul className="max-h-[50vh] overflow-y-auto p-1.5" role="listbox" aria-label={labels.search}>
        {results.length === 0 ? (
          <li className="px-3 py-6 text-center text-[13px] text-text-secondary">{labels.noResults}</li>
        ) : (
          results.map((item, i) => {
            const Icon = ICONS[item.icon];
            return (
              <li key={item.href} role="option" aria-selected={i === index}>
                <button
                  type="button"
                  onClick={() => go(item.href)}
                  onMouseEnter={() => setIndex(i)}
                  className={`flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-start text-[14px] font-medium ${i === index ? 'bg-surface-brand text-text-on-brand' : 'text-text-primary'} ${RING}`}
                >
                  <Icon size={16} className="icon shrink-0" aria-hidden="true" />
                  <span className="min-w-0 flex-1 truncate">{item.label}</span>
                  <span className={`text-[12px] ${i === index ? 'text-text-on-brand' : 'text-text-tertiary'}`}>{item.group}</span>
                </button>
              </li>
            );
          })
        )}
      </ul>
    </dialog>
  );
}
