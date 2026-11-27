import { useState } from 'react';
import { useCollectionActions } from '../hooks/useCollections';
import { InlineNameForm } from './InlineNameForm';

/** A button that opens the "create collection" form. Used in the sidebar and the empty state. */
export function NewCollectionControl({ startOpen = false }: { startOpen?: boolean }) {
  const [open, setOpen] = useState(startOpen);
  const { createCollection } = useCollectionActions();

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded border border-slate-300 px-2 py-1 text-sm"
      >
        New collection
      </button>
    );
  }
  return (
    <InlineNameForm
      label="Collection name"
      submitLabel="Create collection"
      pending={createCollection.isPending}
      error={createCollection.error}
      onCancel={() => setOpen(false)}
      onSubmit={(name) => createCollection.mutate(name, { onSuccess: () => setOpen(false) })}
    />
  );
}
