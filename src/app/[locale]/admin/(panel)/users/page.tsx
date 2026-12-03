import { getTranslations, setRequestLocale } from 'next-intl/server';
import { redirect } from 'next/navigation';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Globe, Search, SlidersHorizontal, Smartphone } from 'lucide-react';
import { isStaff } from '@/lib/http/session';
import { getFullSessionOnce } from '@/lib/http/session-cache';
import { listUsers, userListSchema } from '@/modules/admin/users.service';
import { CIVIC_ROLES, USER_ROLES, USER_STATUSES } from '@/lib/domain/enums';
import { DISTRICTS } from '@/lib/domain/geography';
import { NativeSelect } from '@/components/admin/AdminFields';
import { AdminPageHeader } from '@/components/admin/AdminPage';
import {
  StatusPill, pagerActive, pagerButton, primaryButton, tableCell, tableHeadCell, toolbarSearch, toolbarSelect,
} from '@/components/admin/adminUi';
import { EmptyState } from '@/components/primitives/States';
import { Link } from '@/i18n/navigation';
import { formatTimeAgo } from '@/lib/format/dates';
import { pageWindow } from '@/lib/format/pagination';

/**
 * Users of the app and the website, in one list. Filters are a plain GET form,
 * so the page is server-rendered, shareable by URL and works without scripts.
 * Role changes and other actions are on each person's page.
 */
export default async function AdminUsersPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const lang = locale === 'bn' ? 'bn' : 'en';

  const session = await getFullSessionOnce();
  if (!session) redirect(`/${locale}/login`);
  if (!isStaff(session.user.role)) redirect(`/${locale}/dashboard`);

  const t = await getTranslations('admin');
  const p = await getTranslations('adminPortal');

  const raw = await searchParams;
  const flat: Record<string, string> = Object.fromEntries(
    Object.entries(raw).flatMap(([k, v]) => (typeof v === 'string' && v !== '' ? [[k, v]] : [])),
  );
  const parsed = userListSchema.safeParse(flat);
  const result = await listUsers(parsed.success ? parsed.data : {});
  const pages = Math.max(1, Math.ceil(result.total / result.pageSize));

  const pageHref = (page: number) => `/admin/users?${new URLSearchParams({ ...flat, page: String(page) }).toString()}`;
  const any = { value: '', label: p('any') };
  const districtName = (code: string | null) => {
    if (!code) return '—';
    const d = DISTRICTS.find((x) => x.code === code);
    return d ? d[lang] : code;
  };
  const districts = [...DISTRICTS].sort((a, b) => a.en.localeCompare(b.en));

  const first = result.total === 0 ? 0 : (result.page - 1) * result.pageSize + 1;
  const last = Math.min(result.total, result.page * result.pageSize);
  const pagerOff = `${pagerButton} pointer-events-none opacity-40`;
  const activeFilters = Object.keys(flat).filter((k) => !['q', 'sort', 'page'].includes(k)).length;

  return (
    <div className="flex flex-col gap-4">
      <AdminPageHeader
        title={t('users')}
        description={p('users.intro')}
        actions={
          <div className="flex flex-wrap gap-1.5">
            {USER_ROLES.filter((r) => result.roleCounts[r]).map((role) => (
              <StatusPill key={role} tone={role === 'citizen' ? 'neutral' : 'brand'}>
                {p(`role.${role}`)}: {result.roleCounts[role]}
              </StatusPill>
            ))}
          </div>
        }
      />

      {/* ---------------------------------------------------------- toolbar */}
      <form method="get" className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <label className="relative w-full min-w-48 sm:w-72">
            <span className="sr-only">{p('users.search')}</span>
            <Search size={15} className="icon pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-text-tertiary" aria-hidden="true" />
            <input name="q" type="search" defaultValue={flat.q ?? ''} placeholder={p('users.search')} className={toolbarSearch} />
          </label>
          <label className="flex items-center">
            <span className="sr-only">{p('users.sort')}</span>
            <select name="sort" defaultValue={flat.sort ?? 'newest'} className={toolbarSelect}>
              <option value="newest">{p('users.sortNewest')}</option>
              <option value="oldest">{p('users.sortOldest')}</option>
              <option value="name">{p('users.sortName')}</option>
              <option value="last_active">{p('users.sortLastActive')}</option>
            </select>
          </label>
          <button type="submit" className={primaryButton}>{p('users.apply')}</button>
          {Object.keys(flat).length > 0 ? (
            <Link href="/admin/users" className="inline-flex h-9 items-center px-2 text-[13px] font-medium text-text-link underline">
              {p('users.clear')}
            </Link>
          ) : null}
        </div>

        <details className="group rounded-xl border border-stroke-subtle bg-surface" open={activeFilters > 0}>
          <summary className="flex h-10 cursor-pointer list-none items-center gap-2 px-4 text-[13px] font-medium text-text-primary focus-visible:outline-2 focus-visible:outline-stroke-focus">
            <SlidersHorizontal size={15} className="icon" aria-hidden="true" />
            {t('tableFilters')}
            {activeFilters > 0 ? <StatusPill tone="brand">{activeFilters}</StatusPill> : null}
          </summary>
          <div className="grid grid-cols-1 gap-3 border-t border-stroke-subtle p-4 sm:grid-cols-2 lg:grid-cols-4">
            <NativeSelect id="role" name="role" label={p('users.role')} defaultValue={flat.role ?? ''}
              options={[any, ...USER_ROLES.map((r) => ({ value: r, label: p(`role.${r}`) }))]} />
            <NativeSelect id="status" name="status" label={p('users.status')} defaultValue={flat.status ?? ''}
              options={[any, ...USER_STATUSES.map((s) => ({ value: s, label: p(`status.${s}`) }))]} />
            <NativeSelect id="platform" name="platform" label={p('users.platform')} defaultValue={flat.platform ?? ''}
              options={[any, { value: 'mobile', label: p('platform.mobile') }, { value: 'web', label: p('platform.web') }]} />
            <NativeSelect id="district" name="district" label={p('users.district')} defaultValue={flat.district ?? ''}
              options={[any, ...districts.map((d) => ({ value: d.code, label: d[lang] }))]} />
            <NativeSelect id="activeWithinDays" name="activeWithinDays" label={p('users.active')} defaultValue={flat.activeWithinDays ?? ''}
              options={[any, ...[7, 30, 90].map((d) => ({ value: String(d), label: p('users.days', { days: d }) }))]} />
            <NativeSelect id="civicRole" name="civicRole" label={t('civicRoles')} defaultValue={flat.civicRole ?? ''}
              options={[any, ...CIVIC_ROLES.filter((c) => c !== 'none').map((c) => ({ value: c, label: c.replace(/_/g, ' ') }))]} />
            <NativeSelect id="language" name="language" label={p('users.language')} defaultValue={flat.language ?? ''}
              options={[any, { value: 'bn', label: p('users.bangla') }, { value: 'en', label: p('users.english') }]} />
          </div>
        </details>
      </form>

      {/* ------------------------------------------------------------ table */}
      {result.items.length === 0 ? (
        <EmptyState title={p('users.empty')} />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-stroke-subtle">
          <table className="w-full min-w-[52rem] border-collapse text-start">
            <thead className="bg-ramp-neutral-50">
              <tr>
                <th scope="col" className={tableHeadCell}>{t('colName')}</th>
                <th scope="col" className={tableHeadCell}>{t('colRole')}</th>
                <th scope="col" className={tableHeadCell}>{t('colStatus')}</th>
                <th scope="col" className={tableHeadCell}>{t('colDistrict')}</th>
                <th scope="col" className={tableHeadCell}>{t('colPlatform')}</th>
                <th scope="col" className={tableHeadCell}>{t('colLastActive')}</th>
                <th scope="col" className={tableHeadCell}>{t('colJoined')}</th>
              </tr>
            </thead>
            <tbody>
              {result.items.map((user) => (
                <tr key={user.id} className="border-t border-stroke-subtle align-middle hover:bg-ramp-neutral-50">
                  <td className={tableCell}>
                    <Link href={`/admin/users/${user.id}`} className="text-[13px] font-medium text-text-primary hover:underline">
                      {user.name}
                    </Link>
                    <p className="mt-0.5 text-[12px] tabular text-text-secondary">{user.phoneMasked}</p>
                  </td>
                  <td className={tableCell}><StatusPill tone={user.role === 'citizen' ? 'neutral' : 'brand'}>{p(`role.${user.role}`)}</StatusPill></td>
                  <td className={tableCell}>
                    <StatusPill tone={user.status === 'active' ? 'success' : user.status === 'suspended' ? 'warning' : 'error'}>
                      {p(`status.${user.status}`)}
                    </StatusPill>
                  </td>
                  <td className={`${tableCell} text-text-secondary`}>{districtName(user.district)}</td>
                  <td className={tableCell}>
                    <span className="flex items-center gap-3 text-text-secondary">
                      {user.platforms.includes('mobile') ? (
                        <span className="inline-flex items-center gap-1 text-[12px]">
                          <Smartphone size={14} className="icon" aria-hidden="true" />
                          {p('platform.mobile')}
                        </span>
                      ) : null}
                      {user.platforms.includes('web') ? (
                        <span className="inline-flex items-center gap-1 text-[12px]">
                          <Globe size={14} className="icon" aria-hidden="true" />
                          {p('platform.web')}
                        </span>
                      ) : null}
                    </span>
                  </td>
                  <td className={`${tableCell} text-text-secondary`}>{user.lastLoginAt ? formatTimeAgo(user.lastLoginAt, lang) : p('never')}</td>
                  <td className={`${tableCell} text-text-secondary`}>{formatTimeAgo(user.createdAt, lang)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ----------------------------------------------------------- footer */}
      {result.total > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-[13px] tabular text-text-secondary" aria-live="polite">
            {t('tableShowing', { from: first, to: last, total: result.total })}
          </p>

          <nav className="flex flex-wrap items-center gap-1" aria-label={t('tableGoTo')}>
            {result.page > 1 ? (
              <>
                <Link href={pageHref(1)} className={pagerButton} aria-label={t('tableFirst')}><ChevronsLeft size={14} className="icon" aria-hidden="true" /></Link>
                <Link href={pageHref(result.page - 1)} className={pagerButton} aria-label={t('tablePrev')}><ChevronLeft size={14} className="icon" aria-hidden="true" /></Link>
              </>
            ) : (
              <>
                <span className={pagerOff} aria-hidden="true"><ChevronsLeft size={14} className="icon" /></span>
                <span className={pagerOff} aria-hidden="true"><ChevronLeft size={14} className="icon" /></span>
              </>
            )}
            {pageWindow(result.page, pages).map((entry, i) =>
              entry === '…' ? (
                <span key={`gap-${i}`} aria-hidden="true" className="px-1 text-text-tertiary">…</span>
              ) : (
                <Link
                  key={entry}
                  href={pageHref(entry)}
                  aria-label={t('tablePage', { page: entry })}
                  aria-current={entry === result.page ? 'page' : undefined}
                  className={`${pagerButton} ${entry === result.page ? pagerActive : ''}`}
                >
                  {entry}
                </Link>
              ),
            )}
            {result.page < pages ? (
              <>
                <Link href={pageHref(result.page + 1)} className={pagerButton} aria-label={t('tableNext')}><ChevronRight size={14} className="icon" aria-hidden="true" /></Link>
                <Link href={pageHref(pages)} className={pagerButton} aria-label={t('tableLast')}><ChevronsRight size={14} className="icon" aria-hidden="true" /></Link>
              </>
            ) : (
              <>
                <span className={pagerOff} aria-hidden="true"><ChevronRight size={14} className="icon" /></span>
                <span className={pagerOff} aria-hidden="true"><ChevronsRight size={14} className="icon" /></span>
              </>
            )}
          </nav>

          <form method="get" className="flex items-center gap-2 text-[13px] text-text-secondary">
            {Object.entries(flat)
              .filter(([k]) => k !== 'page')
              .map(([k, v]) => (
                <input key={k} type="hidden" name={k} value={v} />
              ))}
            <label htmlFor="users-goto">{t('tableGoTo')}</label>
            <input
              id="users-goto"
              name="page"
              type="number"
              min={1}
              max={pages}
              inputMode="numeric"
              className="h-8 w-14 rounded-lg border border-stroke-default bg-surface px-2 text-center text-[13px] tabular text-text-primary focus-visible:outline-2 focus-visible:outline-stroke-focus"
            />
            <button type="submit" className="h-8 rounded-lg px-2 text-[13px] font-medium text-text-primary hover:bg-surface-sunken focus-visible:outline-2 focus-visible:outline-stroke-focus">
              {t('tableGo')} ›
            </button>
          </form>
        </div>
      ) : null}
    </div>
  );
}

export const dynamic = 'force-dynamic';
