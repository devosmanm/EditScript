import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Menu, MenuItem, MenuLink } from '../components/Menu';
import { useSession } from '../features/auth';
import { CommandPalette, Sidebar } from '../features/collections';
import { RequestRowMenu, RequestTabsHost, RequestTabsProvider } from '../features/requests';
import { useMediaQuery } from '../lib/useMediaQuery';
import { ConnectionStatus } from './ConnectionStatus';
import { useGuardedSignOut } from './useGuardedSignOut';

const navClass = ({ isActive }: { isActive: boolean }) =>
  `flex items-center rounded-md border-l-2 px-2 py-1.5 text-sm transition-colors ${
    isActive
      ? 'border-brand-600 bg-brand-50 font-medium text-brand-700'
      : 'border-transparent text-neutral-700 hover:bg-surface-muted'
  }`;

function MainNavigation() {
  return (
    <nav aria-label="Main" className="space-y-0.5">
      <NavLink to="/" end className={navClass}>
        Dashboard
      </NavLink>
      <NavLink to="/environments" className={navClass}>
        Environments
      </NavLink>
      <NavLink to="/documentation" className={navClass}>
        Documentation
      </NavLink>
      <NavLink to="/history" className={navClass}>
        History
      </NavLink>
      <NavLink to="/settings" className={navClass}>
        Settings
      </NavLink>
    </nav>
  );
}

/**
 * The signed-in frame: a compact top bar (search, account), a collapsible sidebar, the page and a
 * status footer. On wide screens the sidebar sits beside the page and can be hidden; below 1024px
 * it is a drawer over the page.
 */
export function AppShell() {
  return (
    <RequestTabsProvider>
      <AppFrame />
    </RequestTabsProvider>
  );
}

function AppFrame() {
  const { data } = useSession();
  const signOut = useGuardedSignOut();
  const wide = useMediaQuery('(min-width: 1024px)');
  const { pathname } = useLocation();
  // Each layout remembers its own choice, so resizing the window never loses it.
  const [wideOpen, setWideOpen] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const open = wide ? wideOpen : drawerOpen;
  const email = data?.user.email ?? '';

  // Going to another page closes the drawer; Escape closes it too.
  useEffect(() => setDrawerOpen(false), [pathname]);
  useEffect(() => {
    if (wide || !drawerOpen) return;
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setDrawerOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [wide, drawerOpen]);

  // Ctrl+K (Cmd+K on a Mac) opens search from anywhere.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearching(true);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const toggle = () => (wide ? setWideOpen((value) => !value) : setDrawerOpen((value) => !value));

  return (
    <div className="flex h-screen flex-col">
      <a
        href="#main-content"
        className="sr-only z-50 rounded-md bg-surface px-3 py-2 text-sm font-medium focus:not-sr-only focus:fixed focus:left-2 focus:top-2"
      >
        Skip to main content
      </a>
      <header className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-line bg-surface px-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggle}
            aria-expanded={open}
            aria-controls="app-sidebar"
            aria-label={open ? 'Hide sidebar' : 'Show sidebar'}
            className="btn btn-ghost btn-sm px-2"
          >
            <span aria-hidden>☰</span>
          </button>
          <Link to="/" className="flex items-center gap-2 font-semibold text-brand-950">
            <span
              aria-hidden
              className="flex size-6 items-center justify-center rounded-md bg-brand-600 font-mono text-xs font-bold text-white"
            >
              D
            </span>
            <span className="hidden sm:inline">DevAPI Studio</span>
            <span className="sr-only sm:hidden">DevAPI Studio</span>
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setSearching(true)}
          aria-label="Open search"
          aria-keyshortcuts="Control+K"
          className="input input-sm flex max-w-md flex-1 items-center justify-between gap-2 text-left text-fg-muted"
        >
          <span className="truncate">Search requests, collections…</span>
          <kbd className="hidden shrink-0 rounded border border-line px-1.5 font-mono text-xs sm:inline">
            Ctrl+K
          </kbd>
        </button>

        <div className="flex min-w-0 items-center gap-2 text-sm">
          <span className="hidden min-w-0 truncate text-fg-secondary lg:inline">{email}</span>
          <Menu
            label="Account menu"
            trigger={<span aria-hidden>{email.charAt(0).toUpperCase() || '?'}</span>}
            triggerClassName="flex size-8 items-center justify-center rounded-full bg-brand-600 text-sm font-semibold text-white hover:bg-brand-700"
          >
            <MenuLink to="/settings">Settings</MenuLink>
            <MenuItem onSelect={signOut.request}>Sign out</MenuItem>
          </Menu>
        </div>
      </header>

      <div className="relative flex min-h-0 flex-1">
        {!wide && drawerOpen && (
          <button
            type="button"
            aria-label="Close sidebar"
            tabIndex={-1}
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 top-12 z-20 bg-neutral-950/30"
          />
        )}
        <aside
          id="app-sidebar"
          aria-label="Sidebar"
          hidden={!open}
          className={`flex w-72 shrink-0 flex-col overflow-hidden border-r border-line bg-surface ${
            wide ? '' : 'fixed inset-y-0 left-0 top-12 z-30 shadow-md'
          }`}
        >
          <Sidebar
            title={data?.workspaces[0]?.name ?? 'Workspace'}
            navigation={<MainNavigation />}
            requestActions={(request) => <RequestRowMenu request={request} />}
          />
        </aside>
        <div
          id="main-content"
          tabIndex={-1}
          className="flex min-w-0 flex-1 flex-col overflow-y-auto focus:outline-none"
        >
          <RequestTabsHost />
          <Outlet />
        </div>
      </div>

      <footer className="flex h-8 shrink-0 items-center justify-between gap-3 border-t border-line bg-surface px-3 text-xs">
        <ConnectionStatus />
        <span className="hidden text-fg-muted sm:inline">Ctrl+K search · Ctrl+Enter send</span>
      </footer>

      {searching && <CommandPalette onClose={() => setSearching(false)} />}
      {signOut.dialog}
    </div>
  );
}
