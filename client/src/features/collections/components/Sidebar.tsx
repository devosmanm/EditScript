import { useCollectionTree } from '../hooks/useCollections';
import { CollectionTree } from './CollectionTree';
import { NewCollectionControl } from './NewCollectionControl';

export function Sidebar() {
  const { data, isPending, isError, refetch } = useCollectionTree();

  return (
    <nav
      aria-label="Collections"
      className="w-72 shrink-0 overflow-y-auto border-r border-line bg-surface p-3"
    >
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-fg-muted">Collections</h2>
        {data && data.length > 0 && <NewCollectionControl />}
      </div>

      {isPending && (
        <p role="status" className="text-sm text-fg-secondary">
          Loading collections…
        </p>
      )}

      {isError && (
        <div role="alert" className="notice notice-danger p-2 text-sm">
          <p>Could not load your collections.</p>
          <button type="button" className="link mt-1 font-medium" onClick={() => void refetch()}>
            Retry
          </button>
        </div>
      )}

      {data && data.length === 0 && (
        <p className="text-sm text-fg-secondary">
          No collections yet. Create one from the main panel.
        </p>
      )}
      {data && data.length > 0 && <CollectionTree collections={data} />}
    </nav>
  );
}
