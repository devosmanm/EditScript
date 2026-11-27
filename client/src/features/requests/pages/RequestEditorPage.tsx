import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ApiError } from '../../../lib/api-client';
import { useActiveEnvironment } from '../../environments';
import { ResponsePanel, useSendRequest } from '../../execution';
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
  const sender = useSendRequest();
  const environment = useActiveEnvironment();
  const collectionId = params.get('collectionId');
  const folderId = params.get('folderId');

  if (!collectionId) {
    return (
      <main className="flex-1 p-6 lg:p-8">
        <p>Choose a collection first: use “New request” from a collection or folder menu.</p>
      </main>
    );
  }

  return (
    <main className="flex-1 space-y-6 p-6 lg:p-8">
      <RequestForm
        mode="create"
        initial={BLANK}
        saving={create.isPending}
        error={create.error}
        leaveGuard={leaveGuard}
        environment={environment}
        send={{
          sending: sender.isSending,
          onCancel: sender.cancel,
          // Not saved yet, so there is no stored request to match credentials against.
          onSend: (values) =>
            sender.send({ values, ...(environment.id ? { environmentId: environment.id } : {}) }),
        }}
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
      <ResponsePanel
        sending={sender.isSending}
        error={sender.error}
        result={sender.result}
        onCancel={sender.cancel}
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
  const sender = useSendRequest();
  const environment = useActiveEnvironment();
  const { reset: resetSend, cancel: cancelSend } = sender;

  // Opening a different request starts with a clean response area (and stops a request in flight).
  useEffect(() => {
    cancelSend();
    resetSend();
  }, [requestId, cancelSend, resetSend]);

  if (isPending)
    return (
      <main className="flex-1 p-6 lg:p-8">
        <p role="status" className="text-fg-secondary">
          Loading request…
        </p>
      </main>
    );

  if (error) {
    const notFound = error instanceof ApiError && error.status === 404;
    return (
      <main className="flex-1 p-6 lg:p-8">
        <div role="alert" className="notice notice-danger">
          <p>{notFound ? 'This request no longer exists.' : 'Could not load this request.'}</p>
          {notFound ? (
            <Link to="/" className="link mt-2 inline-block font-medium">
              Back to the dashboard
            </Link>
          ) : (
            <button type="button" className="link mt-2 font-medium" onClick={() => void refetch()}>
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
    <main className="flex-1 space-y-6 p-6 lg:p-8">
      <RequestForm
        // Remounting on every saved version resets the form to what the server now holds.
        key={`${data.id}:${data.updatedAt}`}
        mode="edit"
        initial={saved}
        saving={update.isPending}
        error={mutationError}
        leaveGuard={leaveGuard}
        environment={environment}
        send={{
          sending: sender.isSending,
          onCancel: sender.cancel,
          // The saved request's id lets the server fill in stored credentials shown as masked.
          onSend: (values) =>
            sender.send({
              values,
              requestId: data.id,
              ...(environment.id ? { environmentId: environment.id } : {}),
            }),
        }}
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
                className="btn btn-danger btn-sm"
              >
                Confirm delete
              </button>
              <button
                type="button"
                onClick={() => setConfirmingDelete(false)}
                className="btn btn-secondary btn-sm"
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
                className="btn btn-secondary"
              >
                Duplicate
              </button>
              <button
                type="button"
                onClick={() => setConfirmingDelete(true)}
                className="btn btn-danger-outline"
              >
                Delete
              </button>
            </>
          )
        }
      />
      <ResponsePanel
        sending={sender.isSending}
        error={sender.error}
        result={sender.result}
        onCancel={sender.cancel}
      />
    </main>
  );
}
