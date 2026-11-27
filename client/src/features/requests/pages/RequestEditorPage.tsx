import { useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ApiError } from '../../../lib/api-client';
import { RequestForm } from '../components/RequestForm';
import { useRequest, useRequestActions } from '../hooks/useRequests';
import { EMPTY_CONFIG, type RequestFormValues } from '../types';

const BLANK: RequestFormValues = {
  name: '',
  method: 'GET',
  urlTemplate: '',
  description: '',
  config: EMPTY_CONFIG,
};

export function NewRequestPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { create } = useRequestActions();
  const leaveGuard = useRef({ allow: false });
  const collectionId = params.get('collectionId');
  const folderId = params.get('folderId');

  if (!collectionId) {
    return (
      <main className="flex-1 p-8">
        <p>Choose a collection first: use “New request” from a collection or folder menu.</p>
      </main>
    );
  }

  return (
    <main className="flex-1 p-8">
      <RequestForm
        mode="create"
        initial={BLANK}
        saving={create.isPending}
        error={create.error}
        leaveGuard={leaveGuard}
        onSave={(values) =>
          create.mutate(
            { target: { collectionId, folderId }, values },
            {
              onSuccess: (saved) => {
                leaveGuard.current.allow = true; // saved: leaving is intended, do not prompt
                void navigate(`/requests/${saved.id}`, { replace: true });
              },
            },
          )
        }
      />
    </main>
  );
}

export function EditRequestPage() {
  const { requestId } = useParams();
  const navigate = useNavigate();
  const { data, isPending, error, refetch } = useRequest(requestId);
  const { update, remove, duplicate } = useRequestActions();
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const leaveGuard = useRef({ allow: false });

  if (isPending)
    return (
      <main className="flex-1 p-8">
        <p role="status">Loading request…</p>
      </main>
    );

  if (error) {
    const notFound = error instanceof ApiError && error.status === 404;
    return (
      <main className="flex-1 p-8">
        <div role="alert" className="rounded border border-red-300 bg-red-50 p-4 text-red-800">
          <p>{notFound ? 'This request no longer exists.' : 'Could not load this request.'}</p>
          {notFound ? (
            <Link to="/" className="mt-2 inline-block underline">
              Back to the dashboard
            </Link>
          ) : (
            <button type="button" className="mt-2 underline" onClick={() => void refetch()}>
              Retry
            </button>
          )}
        </div>
      </main>
    );
  }

  const saved: RequestFormValues = {
    name: data.name,
    method: data.method,
    urlTemplate: data.urlTemplate,
    description: data.description ?? '',
    config: data.config,
  };

  const mutationError = update.error ?? duplicate.error ?? remove.error;

  return (
    <main className="flex-1 p-8">
      <RequestForm
        // Remounting on every saved version resets the form to what the server now holds.
        key={`${data.id}:${data.updatedAt}`}
        mode="edit"
        initial={saved}
        saving={update.isPending}
        error={mutationError}
        leaveGuard={leaveGuard}
        onSave={(_values, changes) => update.mutate({ id: data.id, changes })}
        actions={
          confirmingDelete ? (
            <span
              role="group"
              aria-label="Confirm deleting this request"
              className="flex items-center gap-2 text-sm"
            >
              Delete this request?
              <button
                type="button"
                disabled={remove.isPending}
                onClick={() =>
                  remove.mutate(data.id, {
                    onSuccess: () => {
                      leaveGuard.current.allow = true; // deleted: its unsaved edits no longer matter
                      void navigate('/', { replace: true });
                    },
                  })
                }
                className="rounded bg-red-700 px-3 py-1 text-white disabled:opacity-50"
              >
                Confirm delete
              </button>
              <button
                type="button"
                onClick={() => setConfirmingDelete(false)}
                className="rounded border border-slate-300 px-3 py-1"
              >
                Cancel
              </button>
            </span>
          ) : (
            <>
              <button
                type="button"
                disabled={duplicate.isPending}
                onClick={() =>
                  duplicate.mutate(data.id, {
                    onSuccess: (copy) => void navigate(`/requests/${copy.id}`),
                  })
                }
                className="rounded border border-slate-300 px-4 py-2 disabled:opacity-50"
              >
                Duplicate
              </button>
              <button
                type="button"
                onClick={() => setConfirmingDelete(true)}
                className="rounded border border-red-300 px-4 py-2 text-red-700"
              >
                Delete
              </button>
            </>
          )
        }
      />
    </main>
  );
}
