import { statusCategory } from '../../../../lib/format';
import type {
  MediaTypeView,
  OperationDetail,
  OperationSummary,
  ResponseView,
  SecurityView,
} from '../model/view-types';
import { CodeBlock } from './CodeBlock';
import { SafeLink, SafeText } from './SafeText';
import { SchemaTree } from './SchemaTree';

type Props = {
  operation: OperationDetail;
  previous: OperationSummary | undefined;
  next: OperationSummary | undefined;
  onOpenOperation: (id: string) => void;
  onOpenSchema: (name: string) => void;
  onOpenAuth: () => void;
};

/** One endpoint: what it is, how to call it, what it returns and what it needs. */
export function OperationView({
  operation,
  previous,
  next,
  onOpenOperation,
  onOpenSchema,
  onOpenAuth,
}: Props) {
  return (
    <article aria-label={`${operation.method} ${operation.path}`} className="space-y-6">
      <header className="space-y-2">
        <h1 className="flex flex-wrap items-baseline gap-3 text-xl font-semibold">
          <span className="method-badge">{operation.method}</span>
          <code className="break-all font-mono text-lg">{operation.path}</code>
          {operation.deprecated && (
            <span className="rounded bg-warning-soft px-2 py-0.5 text-xs font-medium text-warning">
              deprecated
            </span>
          )}
        </h1>
        {operation.summary && <p className="text-base font-medium">{operation.summary}</p>}
        <p className="flex flex-wrap items-center gap-2 text-xs text-fg-secondary">
          {operation.operationId && (
            <span>
              Operation id: <code>{operation.operationId}</code>
            </span>
          )}
          {operation.tags.map((tag) => (
            <span key={tag} className="rounded bg-surface-muted px-1.5 py-0.5">
              {tag}
            </span>
          ))}
        </p>
        <SafeText text={operation.description} />
        {operation.externalDocs && (
          <p className="text-sm">
            More documentation:{' '}
            <SafeLink url={operation.externalDocs.url}>
              {operation.externalDocs.description ?? operation.externalDocs.url}
            </SafeLink>
          </p>
        )}
      </header>

      {operation.servers.length > 0 && (
        <section aria-label="Servers for this endpoint" className="space-y-1">
          <h2 className="text-base font-semibold">Servers</h2>
          <ul className="text-sm">
            {operation.servers.map((server) => (
              <li key={server.url}>
                <code>{server.url}</code>
                {server.description ? ` — ${server.description}` : ''}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-label="Authentication" className="space-y-2">
        <h2 className="text-base font-semibold">Authentication</h2>
        <SecurityBlock security={operation.security} onOpenAuth={onOpenAuth} />
      </section>

      <section aria-label="Parameters" className="space-y-2">
        <h2 className="text-base font-semibold">Parameters</h2>
        {operation.parameters.length === 0 ? (
          <p className="field-hint">This endpoint has no parameters.</p>
        ) : (
          <ul className="divide-y divide-line rounded-md border border-line">
            {operation.parameters.map((parameter) => (
              <li key={`${parameter.in}:${parameter.name}`} className="space-y-1 p-3 text-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <code className="font-mono font-medium">{parameter.name}</code>
                  <span className="rounded bg-surface-muted px-1.5 text-xs">{parameter.in}</span>
                  {parameter.required && (
                    <span className="rounded bg-danger-soft px-1.5 text-xs text-danger">
                      required
                    </span>
                  )}
                  {parameter.deprecated && (
                    <span className="rounded bg-warning-soft px-1.5 text-xs text-warning">
                      deprecated
                    </span>
                  )}
                </div>
                <SafeText text={parameter.description} className="text-fg-secondary" />
                {parameter.note && (
                  <p className="notice notice-warning text-xs">{parameter.note}</p>
                )}
                {parameter.schema && (
                  <SchemaTree schema={parameter.schema} onOpenSchema={onOpenSchema} />
                )}
                {parameter.examples.map((example, index) => (
                  <CodeBlock key={index} example={example} />
                ))}
              </li>
            ))}
          </ul>
        )}
      </section>

      {operation.requestBody && (
        <section aria-label="Request body" className="space-y-2">
          <h2 className="flex items-center gap-2 text-base font-semibold">
            Request body
            {operation.requestBody.required && (
              <span className="rounded bg-danger-soft px-1.5 text-xs font-normal text-danger">
                required
              </span>
            )}
          </h2>
          <SafeText text={operation.requestBody.description} className="text-fg-secondary" />
          {operation.requestBody.note && (
            <p className="notice notice-warning text-xs">{operation.requestBody.note}</p>
          )}
          <MediaTypes content={operation.requestBody.content} onOpenSchema={onOpenSchema} />
        </section>
      )}

      <section aria-label="Responses" className="space-y-3">
        <h2 className="text-base font-semibold">Responses</h2>
        {operation.responses.length === 0 ? (
          <p className="field-hint">No responses are described.</p>
        ) : (
          operation.responses.map((response) => (
            <ResponseBlock key={response.status} response={response} onOpenSchema={onOpenSchema} />
          ))
        )}
      </section>

      <nav
        aria-label="Next and previous endpoint"
        className="flex flex-wrap justify-between gap-3 border-t border-line pt-4 text-sm"
      >
        {previous ? (
          <button
            type="button"
            className="link text-left"
            onClick={() => onOpenOperation(previous.id)}
          >
            ← {previous.method} {previous.path}
          </button>
        ) : (
          <span />
        )}
        {next && (
          <button
            type="button"
            className="link text-right"
            onClick={() => onOpenOperation(next.id)}
          >
            {next.method} {next.path} →
          </button>
        )}
      </nav>
    </article>
  );
}

export function SecurityBlock({
  security,
  onOpenAuth,
}: {
  security: SecurityView;
  onOpenAuth: () => void;
}) {
  if (!security.declared) {
    return (
      <p className="field-hint">No authentication requirements are declared for this endpoint.</p>
    );
  }
  if (security.alternatives.length === 0)
    return <p className="text-sm">No authentication is required.</p>;
  return (
    <div className="space-y-2 text-sm">
      {security.alternatives.length > 1 && (
        <p className="text-fg-secondary">Any one of these is enough:</p>
      )}
      <ul className="space-y-2">
        {security.alternatives.map((alternative, index) => (
          <li key={index} className="rounded-md border border-line p-3">
            {alternative.schemes.length === 0 ? (
              <p>No authentication (this option is allowed).</p>
            ) : (
              <ul className="space-y-1">
                {alternative.schemes.map((entry) => (
                  <li key={entry.name}>
                    <button type="button" className="link font-medium" onClick={onOpenAuth}>
                      {entry.name}
                    </button>
                    {entry.scheme
                      ? ` — ${entry.scheme.summary}`
                      : ' — not defined in this document'}
                    {entry.scopes.length > 0 && (
                      <span className="block text-xs text-fg-secondary">
                        Scopes:{' '}
                        {entry.scopes.map((scope) => (
                          <code key={scope} className="mr-1 rounded bg-surface-muted px-1 py-0.5">
                            {scope}
                          </code>
                        ))}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

function MediaTypes({
  content,
  onOpenSchema,
}: {
  content: MediaTypeView[];
  onOpenSchema: (name: string) => void;
}) {
  if (content.length === 0) return <p className="field-hint">No content is described.</p>;
  return (
    <div className="space-y-4">
      {content.map((media) => (
        <div key={media.contentType} className="space-y-2 rounded-md border border-line p-3">
          <p className="font-mono text-xs font-medium">{media.contentType}</p>
          {media.schema && <SchemaTree schema={media.schema} onOpenSchema={onOpenSchema} />}
          {media.examples.map((example, index) => (
            <CodeBlock key={index} example={example} />
          ))}
        </div>
      ))}
    </div>
  );
}

function ResponseBlock({
  response,
  onOpenSchema,
}: {
  response: ResponseView;
  onOpenSchema: (name: string) => void;
}) {
  const numeric = /^\d{3}$/.test(response.status);
  return (
    <div className="space-y-2 rounded-md border border-line p-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded bg-surface-muted px-2 py-0.5 font-mono text-sm font-semibold">
          {response.status}
        </span>
        {numeric && (
          <span className="text-xs text-fg-secondary">
            {statusCategory(Number(response.status))}
          </span>
        )}
      </div>
      <SafeText text={response.description} />
      {response.note && <p className="notice notice-warning text-xs">{response.note}</p>}
      {response.headers.length > 0 && (
        <div>
          <p className="text-xs font-medium text-fg-secondary">Headers</p>
          <ul className="mt-1 space-y-1 text-sm">
            {response.headers.map((header) => (
              <li key={header.name}>
                <code className="font-mono">{header.name}</code>
                {header.schema ? ` (${header.schema.type})` : ''}
                {header.required ? ' — required' : ''}
                {header.description ? ` — ${header.description}` : ''}
              </li>
            ))}
          </ul>
        </div>
      )}
      <MediaTypes content={response.content} onOpenSchema={onOpenSchema} />
    </div>
  );
}
