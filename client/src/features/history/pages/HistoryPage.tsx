import { useState } from 'react';
import { Link } from 'react-router-dom';
import { StatusBadge } from '../../../components/StatusBadge';
import { formatBytes, formatDuration } from '../../../lib/format';
import { useHistory, useHistoryActions } from '../hooks/useHistory';
import type { HistoryEntry } from '../types';

function Outcome({ entry }: { entry: HistoryEntry }) {
  if (entry.outcome === 'response' && entry.statusCode !== null) {
    return <StatusBadge statusCode={entry.statusCode} />;
  }
  // No answer was obtained: say so in words, and keep it visibly apart from HTTP statuses.
  return (
    <span className="inline-flex items-center gap-2">
      <span className="rounded-md bg-warning-soft px-2 py-0.5 text-sm font-semibold text-warning">
        No response
      </span>
      {entry.errorCode && <code className="text-xs text-fg-secondary">{entry.errorCode}</code>}
    </span>
  );
}

export function HistoryPage() {
  const history = useHistory();
  const { remove, clear } = useHistoryActions();
  const [confirmingClear, setConfirmingClear] = useState(false);

  const entries = history.data?.pages.flatMap((page) => page.items) ?? [];

  return (
    <main className="flex-1 p-6 lg:p-8">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">History</h1>
        {entries.length > 0 &&
          (confirmingClear ? (
            <span
              role="group"
              aria-label="Confirm clearing history"
              className="flex items-center gap-2 text-sm"
            >
              Delete all history?
              <button
                type="button"
                disabled={clear.isPending}
                onClick={() =>
                  clear.mutate(undefined, { onSuccess: () => setConfirmingClear(false) })
                }
                className="btn btn-danger btn-sm"
              >
                Confirm delete
              </button>
              <button
                type="button"
                onClick={() => setConfirmingClear(false)}
                className="btn btn-secondary btn-sm"
              >
                Cancel
              </button>
            </span>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmingClear(true)}
              className="btn btn-danger-outline btn-sm"
            >
              Clear history
            </button>
          ))}
      </div>

      <p className="field-hint mb-4">
        Your recent requests in this workspace. History keeps the method, the address without its
        query string, the result, the time and the size. It never keeps headers, bodies or query
        strings. Older entries are removed automatically.
      </p>

      {(remove.error || clear.error) && (
        <p role="alert" className="notice notice-danger mb-4">
          Could not change the history. Try again.
        </p>
      )}

      {history.isPending ? (
        <p role="status" className="text-fg-secondary">
          Loading history…
        </p>
      ) : history.error ? (
        <div role="alert" className="notice notice-danger">
          <p>Could not load the history.</p>
          <button
            type="button"
            className="link mt-2 font-medium"
            onClick={() => void history.refetch()}
          >
            Retry
          </button>
        </div>
      ) : entries.length === 0 ? (
        <p className="card p-6 text-fg-secondary">
          Nothing here yet. Requests you send will appear in this list.
        </p>
      ) : (
        <>
          <ul className="card divide-y divide-line">
            {entries.map((entry) => {
              const label = entry.requestName || entry.url;
              return (
                <li
                  key={entry.id}
                  className="flex flex-wrap items-center gap-x-4 gap-y-1 p-3 text-sm"
                >
                  <span className="method-badge">{entry.method}</span>
                  <span className="min-w-48 flex-1">
                    {entry.savedRequestId ? (
                      <Link to={`/requests/${entry.savedRequestId}`} className="link font-medium">
                        {label}
                      </Link>
                    ) : (
                      <span className="font-medium">{label}</span>
                    )}
                    {entry.requestName && (
                      <span className="block break-all font-mono text-xs text-fg-secondary">
                        {entry.url}
                      </span>
                    )}
                  </span>
                  <Outcome entry={entry} />
                  <span className="text-fg-secondary">{formatDuration(entry.durationMs)}</span>
                  <span className="text-fg-secondary">
                    {entry.responseBytes !== null ? formatBytes(entry.responseBytes) : '–'}
                  </span>
                  <time dateTime={entry.createdAt} className="text-fg-secondary">
                    {new Date(entry.createdAt).toLocaleString()}
                  </time>
                  <button
                    type="button"
                    disabled={remove.isPending}
                    onClick={() => remove.mutate(entry.id)}
                    aria-label={`Delete history entry: ${entry.method} ${label}`}
                    className="btn btn-secondary btn-sm"
                  >
                    ✕
                  </button>
                </li>
              );
            })}
          </ul>
          {history.hasNextPage && (
            <button
              type="button"
              disabled={history.isFetchingNextPage}
              onClick={() => void history.fetchNextPage()}
              className="btn btn-secondary mt-4"
            >
              {history.isFetchingNextPage ? 'Loading…' : 'Load more'}
            </button>
          )}
        </>
      )}
    </main>
  );
}
