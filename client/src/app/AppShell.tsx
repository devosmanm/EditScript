import { Link, Outlet } from 'react-router-dom';
import { useSession, useSignOut } from '../features/auth';
import { Sidebar } from '../features/collections';

export function AppShell() {
  const { data } = useSession();
  const signOut = useSignOut();

  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex h-14 items-center justify-between border-b border-line bg-surface px-4">
        <span className="flex items-center gap-2 font-semibold text-brand-950">
          <span
            aria-hidden
            className="flex size-7 items-center justify-center rounded-md bg-brand-600 font-mono text-xs font-bold text-white"
          >
            D
          </span>
          DevAPI Studio
        </span>
        <div className="flex items-center gap-3 text-sm">
          <Link to="/environments" className="link font-medium">
            Environments
          </Link>
          <Link to="/history" className="link font-medium">
            History
          </Link>
          <span className="text-fg-secondary">{data?.user.email}</span>
          <button
            type="button"
            onClick={() => signOut.mutate()}
            disabled={signOut.isPending}
            className="btn btn-secondary btn-sm"
          >
            Sign out
          </button>
        </div>
      </header>
      <div className="flex min-w-0 flex-1">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
