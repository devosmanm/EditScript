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
          className="w-4 text-xs"
        >
          {expanded ? '▾' : '▸'}
        </button>
        <span className={`flex-1 truncate text-sm ${kind === 'collection' ? 'font-medium' : ''}`}>
          {name}
        </span>
        <details ref={menu} className="relative">
          <summary
            aria-label={`Actions for ${name}`}
            className="cursor-pointer list-none rounded px-1 text-sm hover:bg-slate-100"
          >
            ⋯
          </summary>
          <div className="absolute right-0 z-10 mt-1 flex w-36 flex-col rounded border border-slate-200 bg-white p-1 text-sm shadow">
            <Link to={newRequestHref} className="rounded px-2 py-1 hover:bg-slate-100">
              New request
            </Link>
            <button
              type="button"
              onClick={() => choose('new-folder')}
              className="rounded px-2 py-1 text-left hover:bg-slate-100"
            >
              New folder
            </button>
            <button
              type="button"
              onClick={() => choose('rename')}
              className="rounded px-2 py-1 text-left hover:bg-slate-100"
            >
              Rename
            </button>
            <button
              type="button"
              onClick={() => choose('confirm-delete')}
              className="rounded px-2 py-1 text-left text-red-700 hover:bg-red-50"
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
          className="mt-1 rounded border border-red-300 bg-red-50 p-2 text-xs"
        >
          <p>Delete “{name}” and everything inside it? This cannot be undone.</p>
          {remove.error instanceof ApiError && (
            <p role="alert" className="mt-1 text-red-700">
              {remove.error.message}
            </p>
          )}
          <div className="mt-2 flex gap-2">
            <button
              type="button"
              disabled={remove.isPending}
              onClick={() => remove.mutate(id, { onSuccess: () => setMode('idle') })}
              className="rounded bg-red-700 px-2 py-1 text-white disabled:opacity-50"
            >
              Delete
            </button>
            <button
              type="button"
              onClick={() => setMode('idle')}
              className="rounded border border-slate-300 bg-white px-2 py-1"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {expanded && <ul className="ml-3 border-l border-slate-200 pl-2">{children}</ul>}
    </li>
  );
}
