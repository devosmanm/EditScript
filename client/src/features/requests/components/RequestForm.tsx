import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { HTTP_METHODS, type HttpMethod } from '../../collections';
import { ApiError } from '../../../lib/api-client';
import type { RequestFormValues } from '../types';

type Props = {
  initial: RequestFormValues;
  mode: 'create' | 'edit';
  saving: boolean;
  error: unknown;
  onSave: (values: RequestFormValues, changes: Partial<RequestFormValues>) => void;
  actions?: ReactNode;
};

/** Fields that differ from the saved version. Used to send only real changes. */
function diff(initial: RequestFormValues, current: RequestFormValues): Partial<RequestFormValues> {
  const changes: Partial<RequestFormValues> = {};
  if (current.name !== initial.name) changes.name = current.name;
  if (current.method !== initial.method) changes.method = current.method;
  if (current.urlTemplate !== initial.urlTemplate) changes.urlTemplate = current.urlTemplate;
  if (current.description !== initial.description) changes.description = current.description;
  return changes;
}

export function RequestForm({ initial, mode, saving, error, onSave, actions }: Props) {
  const [values, setValues] = useState(initial);
  const changes = diff(initial, values);
  const dirty = Object.keys(changes).length > 0;

  // Warn before closing the tab with unsaved work. (In-app navigation prompts come with Phase 3.)
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const fieldErrors = new Map(
    error instanceof ApiError ? (error.details ?? []).map((d) => [d.field, d.message]) : [],
  );
  const generalError =
    error instanceof ApiError
      ? error.details?.length
        ? null
        : error.message
      : error
        ? 'Could not reach the server. Your changes are still here; try again.'
        : null;

  const set = <K extends keyof RequestFormValues>(key: K, value: RequestFormValues[K]) =>
    setValues((previous) => ({ ...previous, [key]: value }));

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    onSave(values, changes);
  }

  const canSave = values.name.trim() !== '' && (mode === 'create' || dirty) && !saving;

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="flex items-center gap-3">
        <h1 className="text-xl font-semibold">{mode === 'create' ? 'New request' : 'Request'}</h1>
        {dirty && mode === 'edit' && (
          <span role="status" className="text-sm text-amber-700">
            ● Unsaved changes
          </span>
        )}
      </div>

      {generalError && (
        <p role="alert" className="rounded border border-red-300 bg-red-50 p-3 text-red-800">
          {generalError}
        </p>
      )}

      <div>
        <label htmlFor="req-name" className="block text-sm font-medium">
          Name
        </label>
        <input
          id="req-name"
          value={values.name}
          onChange={(e) => set('name', e.target.value)}
          maxLength={120}
          aria-invalid={fieldErrors.has('name')}
          className="mt-1 w-full rounded border border-slate-300 px-3 py-2"
        />
        {fieldErrors.has('name') && (
          <p className="mt-1 text-sm text-red-700">{fieldErrors.get('name')}</p>
        )}
      </div>

      <div className="flex gap-2">
        <div>
          <label htmlFor="req-method" className="block text-sm font-medium">
            Method
          </label>
          <select
            id="req-method"
            value={values.method}
            onChange={(e) => set('method', e.target.value as HttpMethod)}
            className="mt-1 rounded border border-slate-300 px-2 py-2 font-mono"
          >
            {HTTP_METHODS.map((method) => (
              <option key={method} value={method}>
                {method}
              </option>
            ))}
          </select>
        </div>
        <div className="flex-1">
          <label htmlFor="req-url" className="block text-sm font-medium">
            URL
          </label>
          <input
            id="req-url"
            value={values.urlTemplate}
            onChange={(e) => set('urlTemplate', e.target.value)}
            placeholder="{{baseUrl}}/users"
            spellCheck={false}
            aria-invalid={fieldErrors.has('urlTemplate')}
            aria-describedby={fieldErrors.has('urlTemplate') ? 'req-url-error' : undefined}
            className="mt-1 w-full rounded border border-slate-300 px-3 py-2 font-mono"
          />
          {fieldErrors.has('urlTemplate') && (
            <p id="req-url-error" className="mt-1 text-sm text-red-700">
              {fieldErrors.get('urlTemplate')}
            </p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="req-description" className="block text-sm font-medium">
          Description
        </label>
        <textarea
          id="req-description"
          value={values.description}
          onChange={(e) => set('description', e.target.value)}
          rows={3}
          maxLength={2000}
          className="mt-1 w-full rounded border border-slate-300 px-3 py-2"
        />
      </div>

      <p className="text-sm text-slate-600">
        Headers, query parameters, the body and sending the request arrive in the next phases.
      </p>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="submit"
          disabled={!canSave}
          className="rounded bg-slate-900 px-4 py-2 text-white disabled:opacity-50"
        >
          {saving ? 'Saving…' : mode === 'create' ? 'Create request' : 'Save'}
        </button>
        {actions}
      </div>
    </form>
  );
}
