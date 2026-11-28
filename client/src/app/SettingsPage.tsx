import { useSession } from '../features/auth';
import { useGuardedSignOut } from './useGuardedSignOut';

const SHORTCUTS = [
  { keys: 'Ctrl+K (Cmd+K on a Mac)', does: 'Search requests, folders and collections' },
  { keys: 'Ctrl+Enter (Cmd+Enter)', does: 'Send the request being edited' },
  { keys: 'Esc', does: 'Close search, menus and dialogs' },
  { keys: '← → Home End', does: 'Move between tabs' },
];

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });

/** Account and workspace details that already exist, plus the keyboard shortcuts. */
export function SettingsPage() {
  const { data } = useSession();
  const signOut = useGuardedSignOut();
  const workspace = data?.workspaces[0];

  return (
    <main className="flex-1 space-y-6 p-6 lg:p-8">
      <h1 className="text-2xl font-semibold">Settings</h1>

      <section aria-labelledby="account-heading" className="card max-w-2xl p-5">
        <h2 id="account-heading" className="text-base font-semibold">
          Account
        </h2>
        <dl className="mt-3 grid grid-cols-[8rem_1fr] gap-y-2 text-sm">
          <dt className="text-fg-secondary">Email</dt>
          <dd className="break-all font-medium">{data?.user.email}</dd>
          <dt className="text-fg-secondary">Member since</dt>
          <dd>{data ? formatDate(data.user.createdAt) : ''}</dd>
        </dl>
        <div className="mt-4">
          <button
            type="button"
            onClick={signOut.request}
            disabled={signOut.pending}
            className="btn btn-secondary"
          >
            Sign out of this device
          </button>
        </div>
      </section>

      <section aria-labelledby="workspace-heading" className="card max-w-2xl p-5">
        <h2 id="workspace-heading" className="text-base font-semibold">
          Workspace
        </h2>
        {workspace ? (
          <dl className="mt-3 grid grid-cols-[8rem_1fr] gap-y-2 text-sm">
            <dt className="text-fg-secondary">Name</dt>
            <dd className="font-medium">{workspace.name}</dd>
            <dt className="text-fg-secondary">Your role</dt>
            <dd>{workspace.role.charAt(0) + workspace.role.slice(1).toLowerCase()}</dd>
            <dt className="text-fg-secondary">Created</dt>
            <dd>{formatDate(workspace.createdAt)}</dd>
          </dl>
        ) : (
          <p className="mt-2 text-sm text-fg-secondary">No workspace information is available.</p>
        )}
      </section>

      <section aria-labelledby="shortcuts-heading" className="card max-w-2xl p-5">
        <h2 id="shortcuts-heading" className="text-base font-semibold">
          Keyboard shortcuts
        </h2>
        <table className="mt-3 w-full text-left text-sm">
          <caption className="sr-only">Keyboard shortcuts</caption>
          <thead className="sr-only">
            <tr>
              <th scope="col">Keys</th>
              <th scope="col">Action</th>
            </tr>
          </thead>
          <tbody>
            {SHORTCUTS.map((shortcut) => (
              <tr key={shortcut.keys} className="border-t border-line first:border-t-0">
                <td className="w-1/2 py-2 pr-3">
                  <kbd className="rounded border border-line bg-surface-subtle px-1.5 py-0.5 font-mono text-xs">
                    {shortcut.keys}
                  </kbd>
                </td>
                <td className="py-2 text-fg-secondary">{shortcut.does}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      {signOut.dialog}
    </main>
  );
}
