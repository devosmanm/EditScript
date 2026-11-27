import { useSession } from '../features/auth';
import { NewCollectionControl, useCollectionTree } from '../features/collections';

export function DashboardPage() {
  const { data: session } = useSession();
  const { data: collections } = useCollectionTree();
  const empty = collections !== undefined && collections.length === 0;

  return (
    <main className="flex-1 p-8">
      <h1 className="text-2xl font-semibold text-fg">
        {session?.workspaces[0]?.name ?? 'Workspace'}
      </h1>

      {empty ? (
        <section className="card mt-6 max-w-md p-6">
          <h2 className="text-base font-semibold">Create your first collection</h2>
          <p className="mt-1 text-sm text-fg-secondary">
            A collection groups related requests, such as all the endpoints of one API. Add folders
            inside it to organize further.
          </p>
          <div className="mt-4">
            <NewCollectionControl startOpen />
          </div>
        </section>
      ) : (
        <p className="mt-2 text-fg-secondary">
          Pick a request from the sidebar, or use the ⋯ menu on a collection or folder to add one.
        </p>
      )}
    </main>
  );
}
