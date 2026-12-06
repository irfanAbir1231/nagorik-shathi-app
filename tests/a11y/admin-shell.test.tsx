import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import type { ReactNode } from 'react';

const push = vi.fn();
vi.mock('@/i18n/navigation', () => ({
  Link: ({ href, children, ...rest }: { href: string; children: ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
  usePathname: () => '/admin/users',
  useRouter: () => ({ push }),
}));
vi.mock('@/components/layout/LocaleSwitcher', () => ({ LocaleSwitcher: () => <button type="button">bn</button> }));

import { AdminShell, type ShellLabels, type ShellNavGroup } from '@/components/admin/shell/AdminShell';

const labels: ShellLabels = {
  brand: 'Nagorik Shathi',
  brandSub: 'Administration',
  search: 'Search pages',
  searchPlaceholder: 'Where do you want to go?',
  noResults: 'Nothing found',
  collapse: 'Collapse menu',
  expand: 'Expand menu',
  openMenu: 'Open menu',
  close: 'Close',
  back: 'Back to Nagorik Shathi',
  backHint: 'Open the citizen site',
  signOut: 'Sign out',
  signOutFailed: 'Could not sign out.',
  bell: '{n} waiting for review',
  bellNone: 'Nothing new to review',
  skip: 'Skip to main content',
};

const groups: ShellNavGroup[] = [
  {
    label: 'Main menu',
    items: [
      { href: '/admin', label: 'Overview', icon: 'overview' },
      { href: '/admin/users', label: 'Users', icon: 'users' },
      { href: '/admin/programmes', label: 'Programmes', icon: 'programmes' },
    ],
  },
  { label: 'Quality', items: [{ href: '/admin/moderation', label: 'Review queue', icon: 'moderation' }] },
];

function setup(bellCount = 0) {
  return render(
    <AdminShell groups={groups} user={{ name: 'Test Admin', roleLabel: 'Administrator' }} bellCount={bellCount} labels={labels}>
      <h1>Page</h1>
    </AdminShell>,
  );
}

beforeEach(() => {
  push.mockClear();
  // jsdom has no modal <dialog>.
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function close() {
    this.removeAttribute('open');
    this.dispatchEvent(new Event('close'));
  };
});

describe('AdminShell', () => {
  it('lists every menu group and marks only the current page', () => {
    setup();
    const nav = screen.getByRole('navigation', { name: 'Administration' });
    expect(within(nav).getByText('Main menu')).toBeInTheDocument();
    expect(within(nav).getByText('Quality')).toBeInTheDocument();
    expect(within(nav).getByRole('link', { name: 'Users' })).toHaveAttribute('aria-current', 'page');
    expect(within(nav).getByRole('link', { name: 'Overview' })).not.toHaveAttribute('aria-current');
  });

  it('puts the page content in a main landmark with a skip link', () => {
    setup();
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main');
    expect(screen.getByRole('link', { name: 'Skip to main content' })).toHaveAttribute('href', '#main');
  });

  it('collapses to icons and keeps every link named', () => {
    setup();
    fireEvent.click(screen.getByRole('button', { name: 'Collapse menu' }));
    expect(screen.getByRole('button', { name: 'Expand menu' })).toBeInTheDocument();
    const nav = screen.getByRole('navigation', { name: 'Administration' });
    expect(within(nav).getByRole('link', { name: 'Programmes' })).toBeInTheDocument();
  });

  it('says how many items wait for review', () => {
    setup(3);
    expect(screen.getByRole('link', { name: '3 waiting for review' })).toHaveAttribute('href', '/admin/moderation');
  });

  it('jumps to a page from the search: filter, then Enter', () => {
    setup();
    fireEvent.click(screen.getAllByRole('button', { name: 'Search pages' })[0]!);
    const input = screen.getByPlaceholderText('Where do you want to go?');
    fireEvent.change(input, { target: { value: 'prog' } });
    expect(screen.getAllByRole('option')).toHaveLength(1);
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(push).toHaveBeenCalledWith('/admin/programmes');
  });

  it('says so when nothing matches', () => {
    setup();
    fireEvent.click(screen.getAllByRole('button', { name: 'Search pages' })[0]!);
    fireEvent.change(screen.getByPlaceholderText('Where do you want to go?'), { target: { value: 'zzz' } });
    expect(screen.getByText('Nothing found')).toBeInTheDocument();
  });
});
