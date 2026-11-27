import { useSession } from '../features/auth';
import { NewCollectionControl, useCollectionTree } from '../features/collections';

export function DashboardPage() {
  const { data: session } = useSession();
  const { data: collections } = useCollectionTree();
  const empty = collections !== undefined && collections.length === 0;

  return (
    <main className="flex-1 p-8">
      <h1 className="text-xl font-semibold">{session?.workspaces[0]?.name ?? 'Workspace'}</h1>

      {empty ? (
        <section className="mt-6 max-w-md">
          <h2 className="font-medium">Create your first collection</h2>
          <p className="mt-1 text-sm text-slate-600">
            A collection groups related requests, such as all the endpoints of one API. Add folders
            inside it to organize further.
          </p>
          <div className="mt-3">
            <NewCollectionControl startOpen />
          </div>
        </section>
      ) : (
        <p className="mt-2 text-slate-600">
          Pick a request from the sidebar, or use the ⋯ menu on a collection or folder to add one.
        </p>
      )}
    </main>
  );
}
