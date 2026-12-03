'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import {
  ArrowLeft, Bell, Building2, ChevronsLeft, ChevronsRight, Cpu, Database, Globe, Inbox, Landmark,
  LayoutDashboard, LogOut, Menu, MessageSquare, MessageSquareWarning, Scale, Search, ShieldCheck, Users, X,
} from 'lucide-react';
import { Link, usePathname, useRouter } from '@/i18n/navigation';
import { LocaleSwitcher } from '@/components/layout/LocaleSwitcher';

/**
 * The Administration shell: a grouped sidebar, a top bar and a page-jump search.
 *
 * It replaces the citizen sidebar plus the long strip of tabs that every admin
 * page used to repeat. Palette is the Nagorik Shathi web's: deep blue for the
 * active item and primary buttons, sun yellow for markers and counts, cream
 * behind white panels.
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
  readonly signOut: string;
  readonly signOutFailed: string;
  readonly bell: string;
  readonly bellNone: string;
  readonly skip: string;
}

const RING = 'focus-visible:outline-3 focus-visible:outline-stroke-focus focus-visible:outline-offset-2';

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

  // Close the drawer whenever the page changes.
  useEffect(() => setDrawer(false), [pathname]);

  // Ctrl/⌘ + K opens the page search from anywhere.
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
    <div className="flex min-h-screen gap-3 bg-canvas p-3">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-surface focus:px-4 focus:py-2"
      >
        {labels.skip}
      </a>

      {/* ------------------------------------------------ desktop sidebar */}
      <aside
        className={`sticky top-3 hidden h-[calc(100vh-1.5rem)] shrink-0 flex-col rounded-2xl border border-stroke-subtle bg-surface shadow-elev-1 transition-[width] duration-moderate xl:flex ${collapsed ? 'w-[4.75rem]' : 'w-72'}`}
      >
        <SidebarBody
          groups={groups}
          labels={labels}
          collapsed={collapsed}
          isActive={isActive}
          onToggle={() => setCollapsed((c) => !c)}
          onSearch={() => setPalette(true)}
        />
      </aside>

      {/* ---------------------------------------------------- mobile drawer */}
      {drawer ? (
        <div className="fixed inset-0 z-50 xl:hidden">
          <button type="button" aria-label={labels.close} className="absolute inset-0 bg-black/50" onClick={() => setDrawer(false)} />
          <aside className="relative flex h-full w-80 max-w-[85vw] flex-col bg-surface shadow-elev-4">
            <button
              type="button"
              aria-label={labels.close}
              onClick={() => setDrawer(false)}
              className={`absolute end-3 top-3 flex h-10 w-10 items-center justify-center rounded-full hover:bg-surface-sunken ${RING}`}
            >
              <X size={20} className="icon" aria-hidden="true" />
            </button>
            <SidebarBody
              groups={groups}
              labels={labels}
              collapsed={false}
              isActive={isActive}
              onSearch={() => {
                setDrawer(false);
                setPalette(true);
              }}
            />
          </aside>
        </div>
      ) : null}

      {/* ------------------------------------------------------- main panel */}
      <div className="flex min-w-0 flex-1 flex-col rounded-2xl border border-stroke-subtle bg-surface shadow-elev-1">
        <header className="flex min-h-16 items-center justify-between gap-3 border-b border-stroke-subtle px-4 md:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              aria-label={labels.openMenu}
              onClick={() => setDrawer(true)}
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-stroke-subtle hover:bg-surface-sunken xl:hidden ${RING}`}
            >
              <Menu size={20} className="icon" aria-hidden="true" />
            </button>
            <p className="min-w-0 truncate type-label-lg text-text-secondary">
              {labels.brand} <span aria-hidden="true">/</span> <span className="text-text-primary">{current?.label ?? labels.brandSub}</span>
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/admin/moderation"
              aria-label={bellCount > 0 ? labels.bell.replace('{n}', String(bellCount)) : labels.bellNone}
              className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-stroke-subtle hover:bg-surface-sunken ${RING}`}
            >
              <Bell size={20} className="icon" aria-hidden="true" />
              {bellCount > 0 ? (
                <span className="absolute -end-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent-sun px-1 type-caption tabular text-ramp-neutral-900">
                  {bellCount > 99 ? '99+' : bellCount}
                </span>
              ) : null}
            </Link>
            <LocaleSwitcher compact />
            <div className="hidden items-center gap-2 rounded-pill border border-stroke-subtle py-1 pe-4 ps-1 lg:flex">
              <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-brand type-label-md text-text-on-brand">
                {initials(user.name)}
              </span>
              <span className="min-w-0 leading-tight">
                <span className="block max-w-40 truncate type-label-md text-text-primary">{user.name}</span>
                <span className="block type-caption text-text-secondary">{user.roleLabel}</span>
              </span>
            </div>
          </div>
        </header>

        <main id="main" className="min-w-0 flex-1 p-4 md:p-8">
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
  onToggle,
  onSearch,
}: {
  readonly groups: readonly ShellNavGroup[];
  readonly labels: ShellLabels;
  readonly collapsed: boolean;
  readonly isActive: (href: string) => boolean;
  readonly onToggle?: () => void;
  readonly onSearch: () => void;
}) {
  const { signOut, pending, failed } = useSignOut();

  return (
    <>
      <div className="flex items-center gap-2 p-3">
        <Link
          href="/admin"
          className={`flex min-w-0 flex-1 items-center gap-3 rounded-xl border border-stroke-subtle p-2 shadow-elev-1 hover:bg-surface-sunken ${RING}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icon.png" alt="" className="h-10 w-10 shrink-0 rounded-lg object-contain" />
          {!collapsed ? (
            <span className="min-w-0 leading-tight">
              <span className="block truncate type-label-lg text-text-primary">{labels.brand}</span>
              <span className="block truncate type-caption text-text-secondary">{labels.brandSub}</span>
            </span>
          ) : (
            <span className="sr-only">{labels.brand}</span>
          )}
        </Link>
      </div>

      <div className="px-3">
        <button
          type="button"
          onClick={onSearch}
          aria-label={labels.search}
          className={`flex min-h-11 w-full items-center gap-2 rounded-xl bg-surface-sunken px-3 type-body-md text-text-secondary hover:bg-ramp-neutral-100 ${collapsed ? 'justify-center' : ''} ${RING}`}
        >
          <Search size={18} className="icon shrink-0" aria-hidden="true" />
          {!collapsed ? (
            <>
              <span className="min-w-0 flex-1 truncate text-start">{labels.search}</span>
              <kbd className="rounded-md border border-stroke-subtle bg-surface px-1.5 type-caption">Ctrl K</kbd>
            </>
          ) : null}
        </button>
      </div>

      <nav aria-label={labels.brandSub} className="mt-3 min-h-0 flex-1 overflow-y-auto px-3 pb-3">
        {groups.map((group) => (
          <div key={group.label} className="mt-4 first:mt-0">
            {!collapsed ? (
              <p className="px-3 pb-1 type-label-md text-text-tertiary">{group.label}</p>
            ) : (
              <hr className="mx-3 mb-2 border-stroke-subtle" />
            )}
            <ul className="flex flex-col gap-1">
              {group.items.map((item) => {
                const Icon = ICONS[item.icon];
                const active = isActive(item.href);
                return (
                  <li key={item.href} className="relative">
                    {active ? <span aria-hidden="true" className="absolute -start-3 top-2 h-7 w-1 rounded-e-full bg-accent-sun" /> : null}
                    <Link
                      href={item.href}
                      aria-current={active ? 'page' : undefined}
                      title={collapsed ? item.label : undefined}
                      className={`flex min-h-11 items-center gap-3 rounded-xl px-3 type-label-lg transition-colors duration-fast ${collapsed ? 'justify-center' : ''} ${
                        active ? 'bg-surface-brand text-text-on-brand shadow-elev-1' : 'text-text-secondary hover:bg-surface-sunken hover:text-text-primary'
                      } ${RING}`}
                    >
                      <Icon size={20} className="icon shrink-0" aria-hidden="true" />
                      {!collapsed ? <span className="min-w-0 flex-1 truncate">{item.label}</span> : <span className="sr-only">{item.label}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="flex flex-col gap-1 border-t border-stroke-subtle p-3">
        <Link
          href="/nagorik-shathi"
          title={collapsed ? labels.back : undefined}
          className={`flex min-h-11 items-center gap-3 rounded-xl px-3 type-label-lg text-text-secondary hover:bg-surface-sunken ${collapsed ? 'justify-center' : ''} ${RING}`}
        >
          <ArrowLeft size={20} className="icon shrink-0" aria-hidden="true" />
          {!collapsed ? <span className="truncate">{labels.back}</span> : <span className="sr-only">{labels.back}</span>}
        </Link>
        <button
          type="button"
          onClick={() => void signOut()}
          disabled={pending}
          title={collapsed ? labels.signOut : undefined}
          className={`flex min-h-11 items-center gap-3 rounded-xl px-3 type-label-lg text-text-secondary hover:bg-surface-sunken disabled:opacity-60 ${collapsed ? 'justify-center' : ''} ${RING}`}
        >
          <LogOut size={20} className="icon shrink-0" aria-hidden="true" />
          {!collapsed ? <span className="truncate">{labels.signOut}</span> : <span className="sr-only">{labels.signOut}</span>}
        </button>
        {failed ? (
          <p role="alert" className="px-3 type-caption text-text-error">
            {labels.signOutFailed}
          </p>
        ) : null}
      </div>

      {onToggle ? (
        <button
          type="button"
          onClick={onToggle}
          aria-label={collapsed ? labels.expand : labels.collapse}
          className={`absolute -end-3 top-9 hidden h-7 w-7 items-center justify-center rounded-full border border-stroke-subtle bg-surface text-text-secondary shadow-elev-1 hover:bg-surface-sunken xl:flex ${RING}`}
        >
          {collapsed ? <ChevronsRight size={16} className="icon" aria-hidden="true" /> : <ChevronsLeft size={16} className="icon" aria-hidden="true" />}
        </button>
      ) : null}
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
      className="m-auto mt-[12vh] w-[min(36rem,92vw)] rounded-2xl border border-stroke-subtle bg-surface p-0 shadow-elev-4 backdrop:bg-black/50"
    >
      <div className="flex items-center gap-3 border-b border-stroke-subtle px-4">
        <Search size={20} className="icon shrink-0 text-text-secondary" aria-hidden="true" />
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
          className="min-h-14 min-w-0 flex-1 bg-transparent type-body-lg text-text-primary placeholder:text-text-tertiary focus:outline-none"
        />
        <button type="button" onClick={onClose} aria-label={labels.close} className={`flex h-9 w-9 items-center justify-center rounded-full hover:bg-surface-sunken ${RING}`}>
          <X size={18} className="icon" aria-hidden="true" />
        </button>
      </div>
      <ul className="max-h-[50vh] overflow-y-auto p-2" role="listbox" aria-label={labels.search}>
        {results.length === 0 ? (
          <li className="px-3 py-6 text-center type-body-md text-text-secondary">{labels.noResults}</li>
        ) : (
          results.map((item, i) => {
            const Icon = ICONS[item.icon];
            return (
              <li key={item.href} role="option" aria-selected={i === index}>
                <button
                  type="button"
                  onClick={() => go(item.href)}
                  onMouseEnter={() => setIndex(i)}
                  className={`flex min-h-12 w-full items-center gap-3 rounded-xl px-3 text-start type-label-lg ${i === index ? 'bg-surface-brand text-text-on-brand' : 'text-text-primary'} ${RING}`}
                >
                  <Icon size={20} className="icon shrink-0" aria-hidden="true" />
                  <span className="min-w-0 flex-1 truncate">{item.label}</span>
                  <span className={`type-caption ${i === index ? 'text-text-on-brand' : 'text-text-tertiary'}`}>{item.group}</span>
                </button>
              </li>
            );
          })
        )}
      </ul>
    </dialog>
  );
}
