import { useCollectionTree } from '../hooks/useCollections';
import { CollectionTree } from './CollectionTree';
import { NewCollectionControl } from './NewCollectionControl';

export function Sidebar() {
  const { data, isPending, isError, refetch } = useCollectionTree();

  return (
    <nav aria-label="Collections" className="w-72 shrink-0 border-r border-slate-200 p-3">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-600">
          Collections
        </h2>
        {data && data.length > 0 && <NewCollectionControl />}
      </div>

      {isPending && (
        <p role="status" className="text-sm">
          Loading collections…
        </p>
      )}

      {isError && (
        <div
          role="alert"
          className="rounded border border-red-300 bg-red-50 p-2 text-sm text-red-800"
        >
          <p>Could not load your collections.</p>
          <button type="button" className="mt-1 underline" onClick={() => void refetch()}>
            Retry
          </button>
        </div>
      )}

      {data && data.length === 0 && (
        <p className="text-sm text-slate-600">
          No collections yet. Create one from the main panel.
        </p>
      )}
      {data && data.length > 0 && <CollectionTree collections={data} />}
    </nav>
  );
}
