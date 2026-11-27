import { Outlet } from 'react-router-dom';
import { useSession, useSignOut } from '../features/auth';
import { Sidebar } from '../features/collections';

export function AppShell() {
  const { data } = useSession();
  const signOut = useSignOut();

  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex items-center justify-between border-b border-slate-200 px-4 py-2">
        <span className="font-semibold">DevAPI Studio</span>
        <div className="flex items-center gap-3 text-sm">
          <span className="text-slate-600">{data?.user.email}</span>
          <button
            type="button"
            onClick={() => signOut.mutate()}
            disabled={signOut.isPending}
            className="rounded border border-slate-300 px-2 py-1 disabled:opacity-60"
          >
            Sign out
          </button>
        </div>
      </header>
      <div className="flex flex-1">
        <Sidebar />
        <Outlet />
      </div>
    </div>
  );
}
