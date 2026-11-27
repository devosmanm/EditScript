import { useEffect, useMemo, useState } from 'react';
import { StatusBadge } from '../../../components/StatusBadge';
import { ApiError } from '../../../lib/api-client';
import { formatBytes, formatDuration } from '../../../lib/format';
import { isCancelled } from '../hooks/useSendRequest';
import type { ExecutionResult } from '../types';

type Props = {
  sending: boolean;
  error: unknown;
  result: ExecutionResult | undefined;
  onCancel: () => void;
};

/**
 * Shows the outcome of a send. Everything from the other server (body, headers, status text) is
 * untrusted: it is only ever rendered as plain text, never as HTML.
 */
export function ResponsePanel({ sending, error, result, onCancel }: Props) {
  return (
    <section aria-label="Response" className="card p-4">
      <h2 className="mb-3 text-lg font-semibold">Response</h2>
      {sending ? (
        <div role="status" className="flex items-center gap-3 text-fg-secondary">
          <span>Sending…</span>
          <button type="button" onClick={onCancel} className="btn btn-secondary btn-sm">
            Cancel
          </button>
        </div>
      ) : error ? (
        <SendError error={error} />
      ) : result?.outcome === 'response' && result.response ? (
        <ResponseView result={result} response={result.response} />
      ) : result?.outcome === 'transport_error' && result.transportError ? (
        <TransportErrorView result={result} problem={result.transportError} />
      ) : (
        <p className="field-hint">Send the request to see the response here.</p>
      )}
    </section>
  );
}

/** The request never went out (or the app could not reach its own server). */
function SendError({ error }: { error: unknown }) {
  if (isCancelled(error)) {
    return (
      <p role="status" className="notice notice-info">
        Request cancelled.
      </p>
    );
  }
  if (error instanceof ApiError) {
    return (
      <div role="alert" className="notice notice-danger">
        <p className="font-medium">Could not send the request</p>
        <p>{error.message}</p>
        {error.details && error.details.length > 0 && (
          <ul className="mt-1 list-disc pl-5 text-sm">
            {error.details.map((detail) => (
              <li key={`${detail.field}:${detail.message}`}>
                {detail.field ? `${detail.field}: ` : ''}
                {detail.message}
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  }
  return (
    <p role="alert" className="notice notice-danger">
      Could not reach the server. Check your connection and try again.
    </p>
  );
}

/** No answer from the other server: a different thing from an HTTP error status. */
function TransportErrorView({
  result,
  problem,
}: {
  result: ExecutionResult;
  problem: { code: string; message: string };
}) {
  return (
    <div role="alert" className="notice notice-warning">
      <p className="font-medium">No response received</p>
      <p>{problem.message}</p>
      <p className="mt-1 text-xs text-fg-secondary">
        Reason: <code>{problem.code}</code> · after {formatDuration(result.durationMs)}
      </p>
    </div>
  );
}

const RENDER_LIMIT = 500_000; // characters drawn on screen; Copy still copies everything
const PRETTY_LIMIT = 1_000_000; // larger bodies are not parsed, so the page stays responsive

function prettyJson(text: string, contentType: string | null): string | null {
  const looksJson = contentType !== null && /json/i.test(contentType);
  if (!looksJson || text.length > PRETTY_LIMIT) return null;
  try {
    return JSON.stringify(JSON.parse(text), null, 2);
  } catch {
    return null;
  }
}

function ResponseView({
  result,
  response,
}: {
  result: ExecutionResult;
  response: NonNullable<ExecutionResult['response']>;
}) {
  const [tab, setTab] = useState<'body' | 'headers'>('body');
  const [raw, setRaw] = useState(false);
  const [copied, setCopied] = useState<'idle' | 'done' | 'failed'>('idle');

  const pretty = useMemo(
    () => (response.bodyText === null ? null : prettyJson(response.bodyText, response.contentType)),
    [response.bodyText, response.contentType],
  );
  const shown = raw || pretty === null ? (response.bodyText ?? '') : pretty;

  // The "Copied" message clears itself.
  useEffect(() => {
    if (copied === 'idle') return;
    const timer = setTimeout(() => setCopied('idle'), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(shown);
      setCopied('done');
    } catch {
      setCopied('failed');
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
        <StatusBadge statusCode={response.statusCode} statusText={response.statusText} />
        <span className="text-fg-secondary">Time: {formatDuration(result.durationMs)}</span>
        <span className="text-fg-secondary">Size: {formatBytes(response.sizeBytes)}</span>
      </div>

      {result.redirects.length > 0 && (
        <details className="text-sm text-fg-secondary">
          <summary className="cursor-pointer">
            Followed {result.redirects.length}{' '}
            {result.redirects.length === 1 ? 'redirect' : 'redirects'}
          </summary>
          <ol className="mt-1 list-decimal pl-5 font-mono text-xs">
            {result.redirects.map((hop, index) => (
              <li key={index}>
                {hop.statusCode} → {hop.url}
              </li>
            ))}
          </ol>
          <p className="mt-1 font-mono text-xs">Final address: {response.finalUrl}</p>
        </details>
      )}

      {response.bodyTruncated && (
        <p role="status" className="notice notice-warning">
          The response was larger than the limit, so only the first part is shown.
        </p>
      )}

      <div role="tablist" aria-label="Response details" className="flex gap-1 border-b border-line">
        {(['body', 'headers'] as const).map((id) => (
          <button
            key={id}
            type="button"
            role="tab"
            id={`response-tab-${id}`}
            aria-selected={tab === id}
            aria-controls={`response-panel-${id}`}
            onClick={() => setTab(id)}
            className={`-mb-px rounded-t-md border-b-2 px-3 py-2 text-sm transition-colors ${
              tab === id
                ? 'border-brand-600 font-medium text-brand-700'
                : 'border-transparent text-fg-secondary hover:text-fg'
            }`}
          >
            {id === 'body' ? 'Body' : `Headers (${response.headers.length})`}
          </button>
        ))}
      </div>

      {tab === 'body' ? (
        <div role="tabpanel" id="response-panel-body" aria-labelledby="response-tab-body">
          {response.bodyIsBinary ? (
            <p className="notice notice-info">
              Binary content ({formatBytes(response.sizeBytes)}) is not shown.
            </p>
          ) : shown === '' ? (
            <p className="field-hint">The response has no body.</p>
          ) : (
            <>
              <div className="mb-2 flex flex-wrap items-center gap-2">
                {pretty !== null && (
                  <span role="group" aria-label="Body format" className="flex gap-1">
                    <button
                      type="button"
                      aria-pressed={!raw}
                      onClick={() => setRaw(false)}
                      className="btn btn-secondary btn-sm aria-pressed:border-brand-600"
                    >
                      Pretty
                    </button>
                    <button
                      type="button"
                      aria-pressed={raw}
                      onClick={() => setRaw(true)}
                      className="btn btn-secondary btn-sm aria-pressed:border-brand-600"
                    >
                      Raw
                    </button>
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => void copy()}
                  className="btn btn-secondary btn-sm"
                >
                  Copy
                </button>
                <span role="status" className="text-sm text-fg-secondary">
                  {copied === 'done' ? 'Copied' : copied === 'failed' ? 'Could not copy' : ''}
                </span>
              </div>
              {/* A text node inside <pre>: React escapes it, so a body containing HTML or script
                  is displayed as characters and never runs. */}
              <pre
                tabIndex={0}
                aria-label="Response body"
                className="max-h-96 overflow-auto whitespace-pre-wrap break-all rounded-md border border-line bg-surface-subtle p-3 font-mono text-xs"
              >
                {shown.length > RENDER_LIMIT ? shown.slice(0, RENDER_LIMIT) : shown}
              </pre>
              {shown.length > RENDER_LIMIT && (
                <p className="field-hint mt-1 text-xs">
                  Showing the first {RENDER_LIMIT.toLocaleString()} characters. Copy copies all of
                  it.
                </p>
              )}
            </>
          )}
        </div>
      ) : (
        <div role="tabpanel" id="response-panel-headers" aria-labelledby="response-tab-headers">
          {response.headers.length === 0 ? (
            <p className="field-hint">The response has no headers.</p>
          ) : (
            <table className="w-full text-left text-xs">
              <caption className="sr-only">Response headers</caption>
              <thead>
                <tr className="text-fg-secondary">
                  <th scope="col" className="w-1/3 py-1 pr-3 font-medium">
                    Name
                  </th>
                  <th scope="col" className="py-1 font-medium">
                    Value
                  </th>
                </tr>
              </thead>
              <tbody className="font-mono">
                {response.headers.map((header, index) => (
                  <tr key={index} className="border-t border-line align-top">
                    <td className="break-all py-1 pr-3">{header.name}</td>
                    <td className="break-all py-1">{header.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
