import { getTranslations, setRequestLocale } from 'next-intl/server';
import { redirect } from 'next/navigation';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Globe, Search, SlidersHorizontal, Smartphone } from 'lucide-react';
import { getFullSession, isStaff } from '@/lib/http/session';
import { listUsers, userListSchema } from '@/modules/admin/users.service';
import { CIVIC_ROLES, USER_ROLES, USER_STATUSES } from '@/lib/domain/enums';
import { DISTRICTS } from '@/lib/domain/geography';
import { NativeSelect } from '@/components/admin/AdminFields';
import { AdminPageHeader } from '@/components/admin/AdminPage';
import { Badge } from '@/components/primitives/Chip';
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

  const session = await getFullSession();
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
  const pagerLink =
    'flex h-10 min-w-10 items-center justify-center rounded-xl border border-stroke-subtle px-2 type-label-md tabular text-text-secondary hover:bg-surface-sunken focus-visible:outline-3 focus-visible:outline-stroke-focus focus-visible:outline-offset-2';
  const pagerOff = 'flex h-10 min-w-10 items-center justify-center rounded-xl border border-stroke-subtle px-2 text-text-disabled opacity-40';
  const activeFilters = Object.keys(flat).filter((k) => !['q', 'sort', 'page'].includes(k)).length;

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader title={t('users')} description={p('users.intro')} />

      <div className="flex flex-wrap gap-2">
        {USER_ROLES.filter((r) => result.roleCounts[r]).map((role) => (
          <Badge key={role} tone={role === 'citizen' ? 'neutral' : 'brand'}>
            {p(`role.${role}`)}: {result.roleCounts[role]}
          </Badge>
        ))}
      </div>

      {/* ---------------------------------------------------------- toolbar */}
      <form method="get" className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <label className="relative min-w-56 flex-1 sm:max-w-sm">
            <span className="sr-only">{p('users.search')}</span>
            <Search size={18} className="icon pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-text-secondary" aria-hidden="true" />
            <input
              name="q"
              type="search"
              defaultValue={flat.q ?? ''}
              placeholder={p('users.search')}
              className="min-h-11 w-full rounded-pill border border-stroke-default bg-surface ps-11 pe-4 type-body-md text-text-primary placeholder:text-text-tertiary focus-visible:outline-3 focus-visible:outline-stroke-focus focus-visible:outline-offset-2"
            />
          </label>
          <label className="flex items-center gap-2">
            <span className="sr-only">{p('users.sort')}</span>
            <select
              name="sort"
              defaultValue={flat.sort ?? 'newest'}
              className="min-h-11 rounded-pill border border-stroke-default bg-surface px-4 type-label-md text-text-primary focus-visible:outline-3 focus-visible:outline-stroke-focus focus-visible:outline-offset-2"
            >
              <option value="newest">{p('users.sortNewest')}</option>
              <option value="oldest">{p('users.sortOldest')}</option>
              <option value="name">{p('users.sortName')}</option>
              <option value="last_active">{p('users.sortLastActive')}</option>
            </select>
          </label>
          <button
            type="submit"
            className="inline-flex min-h-11 items-center rounded-pill bg-surface-brand px-6 type-label-md text-text-on-brand hover:opacity-90 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-stroke-focus"
          >
            {p('users.apply')}
          </button>
          {Object.keys(flat).length > 0 ? (
            <Link href="/admin/users" className="inline-flex min-h-11 items-center px-3 type-label-md text-text-link underline">
              {p('users.clear')}
            </Link>
          ) : null}
        </div>

        <details className="group rounded-2xl border border-stroke-subtle bg-surface" open={activeFilters > 0}>
          <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2 px-5 type-label-lg text-text-primary focus-visible:outline-3 focus-visible:outline-stroke-focus focus-visible:outline-offset-2">
            <SlidersHorizontal size={18} className="icon" aria-hidden="true" />
            {t('tableFilters')}
            {activeFilters > 0 ? <Badge tone="brand">{activeFilters}</Badge> : null}
          </summary>
          <div className="grid grid-cols-1 gap-3 border-t border-stroke-subtle p-5 sm:grid-cols-2 lg:grid-cols-4">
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
        <div className="overflow-x-auto rounded-2xl border border-stroke-subtle">
          <table className="w-full min-w-[56rem] border-collapse text-start">
            <thead className="bg-surface-sunken">
              <tr className="type-label-md text-text-secondary">
                <th scope="col" className="px-5 py-3 text-start font-medium">{t('colName')}</th>
                <th scope="col" className="px-3 py-3 text-start font-medium">{t('colRole')}</th>
                <th scope="col" className="px-3 py-3 text-start font-medium">{t('colStatus')}</th>
                <th scope="col" className="px-3 py-3 text-start font-medium">{t('colDistrict')}</th>
                <th scope="col" className="px-3 py-3 text-start font-medium">{t('colPlatform')}</th>
                <th scope="col" className="px-3 py-3 text-start font-medium">{t('colLastActive')}</th>
                <th scope="col" className="px-5 py-3 text-start font-medium">{t('colJoined')}</th>
              </tr>
            </thead>
            <tbody>
              {result.items.map((user) => (
                <tr key={user.id} className="border-t border-stroke-subtle align-middle hover:bg-surface-sunken/60">
                  <td className="px-5 py-4">
                    <Link href={`/admin/users/${user.id}`} className="type-label-lg text-text-link underline">
                      {user.name}
                    </Link>
                    <p className="type-caption mt-0.5 tabular text-text-secondary">{user.phoneMasked}</p>
                  </td>
                  <td className="px-3 py-4"><Badge tone={user.role === 'citizen' ? 'neutral' : 'brand'}>{p(`role.${user.role}`)}</Badge></td>
                  <td className="px-3 py-4">
                    <Badge tone={user.status === 'active' ? 'success' : user.status === 'suspended' ? 'warning' : 'error'}>
                      {p(`status.${user.status}`)}
                    </Badge>
                  </td>
                  <td className="px-3 py-4 type-body-md text-text-secondary">{districtName(user.district)}</td>
                  <td className="px-3 py-4">
                    <span className="flex items-center gap-3 text-text-secondary">
                      {user.platforms.includes('mobile') ? (
                        <span className="inline-flex items-center gap-1 type-caption">
                          <Smartphone size={16} className="icon" aria-hidden="true" />
                          {p('platform.mobile')}
                        </span>
                      ) : null}
                      {user.platforms.includes('web') ? (
                        <span className="inline-flex items-center gap-1 type-caption">
                          <Globe size={16} className="icon" aria-hidden="true" />
                          {p('platform.web')}
                        </span>
                      ) : null}
                    </span>
                  </td>
                  <td className="px-3 py-4 type-body-md text-text-secondary">{user.lastLoginAt ? formatTimeAgo(user.lastLoginAt, lang) : p('never')}</td>
                  <td className="px-5 py-4 type-body-md text-text-secondary">{formatTimeAgo(user.createdAt, lang)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ----------------------------------------------------------- footer */}
      {result.total > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="type-body-md tabular text-text-secondary" aria-live="polite">
            {t('tableShowing', { from: first, to: last, total: result.total })}
          </p>

          <nav className="flex flex-wrap items-center gap-1.5" aria-label={t('tableGoTo')}>
            {result.page > 1 ? (
              <>
                <Link href={pageHref(1)} className={pagerLink} aria-label={t('tableFirst')}><ChevronsLeft size={16} className="icon" aria-hidden="true" /></Link>
                <Link href={pageHref(result.page - 1)} className={pagerLink} aria-label={t('tablePrev')}><ChevronLeft size={16} className="icon" aria-hidden="true" /></Link>
              </>
            ) : (
              <>
                <span className={pagerOff} aria-hidden="true"><ChevronsLeft size={16} className="icon" /></span>
                <span className={pagerOff} aria-hidden="true"><ChevronLeft size={16} className="icon" /></span>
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
                  className={`${pagerLink} ${entry === result.page ? '!border-transparent !bg-surface-brand !text-text-on-brand' : ''}`}
                >
                  {entry}
                </Link>
              ),
            )}
            {result.page < pages ? (
              <>
                <Link href={pageHref(result.page + 1)} className={pagerLink} aria-label={t('tableNext')}><ChevronRight size={16} className="icon" aria-hidden="true" /></Link>
                <Link href={pageHref(pages)} className={pagerLink} aria-label={t('tableLast')}><ChevronsRight size={16} className="icon" aria-hidden="true" /></Link>
              </>
            ) : (
              <>
                <span className={pagerOff} aria-hidden="true"><ChevronRight size={16} className="icon" /></span>
                <span className={pagerOff} aria-hidden="true"><ChevronsRight size={16} className="icon" /></span>
              </>
            )}
          </nav>

          <form method="get" className="flex items-center gap-2 type-body-md text-text-secondary">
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
              className="min-h-10 w-16 rounded-xl border border-stroke-default bg-surface px-3 text-center type-label-md tabular text-text-primary focus-visible:outline-3 focus-visible:outline-stroke-focus focus-visible:outline-offset-2"
            />
            <button type="submit" className="min-h-10 rounded-xl px-3 type-label-md text-text-link hover:bg-surface-sunken focus-visible:outline-3 focus-visible:outline-stroke-focus focus-visible:outline-offset-2">
              {t('tableGo')}
            </button>
          </form>
        </div>
      ) : null}
    </div>
  );
}

export const dynamic = 'force-dynamic';
