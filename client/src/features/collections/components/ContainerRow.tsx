import { useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ApiError } from '../../../lib/api-client';
import { useCollectionActions } from '../hooks/useCollections';
import { InlineNameForm } from './InlineNameForm';

type Props = {
  kind: 'collection' | 'folder';
  id: string;
  collectionId: string;
  name: string;
  children: ReactNode;
};

type Mode = 'idle' | 'rename' | 'new-folder' | 'confirm-delete';

/** One collection or folder in the tree: name, expand/collapse, an actions menu and its contents. */
export function ContainerRow({ kind, id, collectionId, name, children }: Props) {
  const actions = useCollectionActions();
  const [mode, setMode] = useState<Mode>('idle');
  const [expanded, setExpanded] = useState(true);
  const menu = useRef<HTMLDetailsElement>(null);

  const rename = kind === 'collection' ? actions.renameCollection : actions.renameFolder;
  const remove = kind === 'collection' ? actions.deleteCollection : actions.deleteFolder;

  function choose(next: Mode) {
    if (menu.current) menu.current.open = false;
    setMode(next);
  }

  const newRequestHref =
    kind === 'collection'
      ? `/requests/new?collectionId=${collectionId}`
      : `/requests/new?collectionId=${collectionId}&folderId=${id}`;

  return (
    <li>
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => setExpanded((value) => !value)}
          aria-expanded={expanded}
          aria-label={`${expanded ? 'Collapse' : 'Expand'} ${name}`}
          className="w-5 rounded text-xs text-fg-muted hover:bg-surface-muted hover:text-fg"
        >
          {expanded ? '▾' : '▸'}
        </button>
        <span
          className={`flex-1 truncate text-sm ${kind === 'collection' ? 'font-semibold text-fg' : 'text-neutral-800'}`}
        >
          {name}
        </span>
        <details ref={menu} className="relative">
          <summary
            aria-label={`Actions for ${name}`}
            className="cursor-pointer list-none rounded px-1.5 text-sm text-fg-secondary hover:bg-surface-muted hover:text-fg"
          >
            ⋯
          </summary>
          <div className="absolute right-0 z-10 mt-1 flex w-40 flex-col rounded-lg border border-line bg-surface p-1 text-sm shadow-md">
            <Link
              to={newRequestHref}
              className="rounded-md px-2 py-1.5 hover:bg-brand-50 hover:text-brand-700"
            >
              New request
            </Link>
            <button
              type="button"
              onClick={() => choose('new-folder')}
              className="rounded-md px-2 py-1.5 text-left hover:bg-brand-50 hover:text-brand-700"
            >
              New folder
            </button>
            <button
              type="button"
              onClick={() => choose('rename')}
              className="rounded-md px-2 py-1.5 text-left hover:bg-brand-50 hover:text-brand-700"
            >
              Rename
            </button>
            <button
              type="button"
              onClick={() => choose('confirm-delete')}
              className="rounded-md px-2 py-1.5 text-left text-danger hover:bg-danger-soft"
            >
              Delete
            </button>
          </div>
        </details>
      </div>

      {mode === 'rename' && (
        <InlineNameForm
          label={`New name for ${name}`}
          initialValue={name}
          submitLabel="Save"
          pending={rename.isPending}
          error={rename.error}
          onCancel={() => setMode('idle')}
          onSubmit={(newName) =>
            rename.mutate({ id, name: newName }, { onSuccess: () => setMode('idle') })
          }
        />
      )}

      {mode === 'new-folder' && (
        <InlineNameForm
          label="Folder name"
          submitLabel="Create folder"
          pending={actions.createFolder.isPending}
          error={actions.createFolder.error}
          onCancel={() => setMode('idle')}
          onSubmit={(folderName) =>
            actions.createFolder.mutate(
              { collectionId, parentFolderId: kind === 'folder' ? id : null, name: folderName },
              {
                onSuccess: () => {
                  setMode('idle');
                  setExpanded(true);
                },
              },
            )
          }
        />
      )}

      {mode === 'confirm-delete' && (
        <div
          role="group"
          aria-label={`Confirm deleting ${name}`}
          className="notice notice-danger mt-1 p-2 text-xs"
        >
          <p>Delete “{name}” and everything inside it? This cannot be undone.</p>
          {remove.error instanceof ApiError && (
            <p role="alert" className="mt-1 text-danger">
              {remove.error.message}
            </p>
          )}
          <div className="mt-2 flex gap-2">
            <button
              type="button"
              disabled={remove.isPending}
              onClick={() => remove.mutate(id, { onSuccess: () => setMode('idle') })}
              className="btn btn-danger btn-sm"
            >
              Delete
            </button>
            <button
              type="button"
              onClick={() => setMode('idle')}
              className="btn btn-secondary btn-sm"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {expanded && <ul className="ml-3 space-y-0.5 border-l border-line pl-2">{children}</ul>}
    </li>
  );
}
