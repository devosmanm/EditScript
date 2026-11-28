import { useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, MenuItem } from '../../../components/Menu';
import { LoadError } from '../../../components/LoadError';
import { Skeleton } from '../../../components/Skeleton';
import { useCollectionActions, useCollectionTree } from '../hooks/useCollections';
import { newRequestHref, useTreeContext } from '../hooks/useTreeContext';
import { filterTree } from '../tree-utils';
import { CollectionTree, type RequestActions } from './CollectionTree';
import { InlineNameForm } from './InlineNameForm';
import { CreateCollectionForm } from './NewCollectionControl';

type Props = {
  /** Shown above the actions, for example the workspace name. */
  title: string;
  /** Links to other areas (Environments, History), shown between the search and the tree. */
  navigation?: ReactNode;
  requestActions?: RequestActions;
};

type Creating = 'collection' | 'folder' | null;

/**
 * The sidebar content: a "New" menu, a search box and the collection tree. The app shell decides
 * where it sits and whether it is collapsed.
 */
export function Sidebar({ title, navigation, requestActions }: Props) {
  const { data, isPending, isError, error, refetch } = useCollectionTree();
  const context = useTreeContext(data);
  const navigate = useNavigate();
  const { createFolder } = useCollectionActions();
  const [creating, setCreating] = useState<Creating>(null);
  const [query, setQuery] = useState('');

  const searching = query.trim() !== '';
  const visible = data ? filterTree(data, query) : [];

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 p-3">
      <p className="truncate text-sm font-semibold text-fg">{title}</p>

      <div className="flex items-center gap-2">
        <Menu
          label="New"
          align="left"
          trigger={
            <>
              New <span aria-hidden>▾</span>
            </>
          }
          triggerClassName="btn btn-primary btn-sm"
        >
          <MenuItem onSelect={() => setCreating('collection')}>New collection</MenuItem>
          <MenuItem onSelect={() => void navigate(newRequestHref(context))}>New request</MenuItem>
          {context && (
            <MenuItem onSelect={() => setCreating('folder')}>
              New folder in {context.label}
            </MenuItem>
          )}
        </Menu>
        <div className="min-w-0 flex-1">
          <label htmlFor="sidebar-search" className="sr-only">
            Search collections and requests
          </label>
          <input
            id="sidebar-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search…"
            autoComplete="off"
            className="input input-sm"
          />
        </div>
      </div>

      {creating === 'collection' && <CreateCollectionForm onDone={() => setCreating(null)} />}
      {creating === 'folder' && context && (
        <InlineNameForm
          label={`Folder name (in ${context.label})`}
          submitLabel="Create folder"
          pending={createFolder.isPending}
          error={createFolder.error}
          onCancel={() => setCreating(null)}
          onSubmit={(name) =>
            createFolder.mutate(
              { collectionId: context.collectionId, parentFolderId: context.folderId, name },
              { onSuccess: () => setCreating(null) },
            )
          }
        />
      )}

      {navigation}

      <nav
        aria-label="Collections"
        className="-mx-1 min-h-0 flex-1 overflow-y-auto border-t border-line px-1 pt-3"
      >
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-fg-muted">
          Collections
        </h3>

        {isPending && (
          <div role="status" aria-busy="true" className="space-y-2">
            <p className="sr-only">Loading collections…</p>
            <Skeleton className="h-6 w-full" />
            <Skeleton className="h-6 w-5/6" />
            <Skeleton className="h-6 w-2/3" />
          </div>
        )}

        {isError && (
          <LoadError error={error} what="your collections" onRetry={() => void refetch()} />
        )}

        {data && data.length === 0 && (
          <p className="text-sm text-fg-secondary">
            No collections yet. Create one from the main panel.
          </p>
        )}

        {data && data.length > 0 && visible.length === 0 && (
          <div role="status" className="text-sm text-fg-secondary">
            <p>No matches for “{query.trim()}”.</p>
            <button type="button" className="link mt-1" onClick={() => setQuery('')}>
              Clear search
            </button>
          </div>
        )}

        {visible.length > 0 && (
          <CollectionTree
            collections={visible}
            searching={searching}
            requestActions={requestActions}
          />
        )}
      </nav>
    </div>
  );
}
