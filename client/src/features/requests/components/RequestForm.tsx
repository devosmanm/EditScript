import {
  useEffect,
  useMemo,
  useState,
  type FormEvent,
  type MutableRefObject,
  type ReactNode,
} from 'react';
import { useBlocker } from 'react-router-dom';
import { ApiError } from '../../../lib/api-client';
import { HTTP_METHODS, type HttpMethod } from '../../collections';
import { DEFAULT_TIMEOUT_MS, MAX_TIMEOUT_MS, MIN_TIMEOUT_MS } from '../limits';
import { stableJson } from '../stable-json';
import type { RequestConfig, RequestFormValues } from '../types';
import { validateRequestValues, type Issues } from '../validation';
import { BodyEditor } from './BodyEditor';
import { KeyValueEditor } from './KeyValueEditor';

type TabId = 'params' | 'headers' | 'body' | 'settings';

type Props = {
  initial: RequestFormValues;
  mode: 'create' | 'edit';
  saving: boolean;
  error: unknown;
  onSave: (values: RequestFormValues, changes: Partial<RequestFormValues>) => void;
  actions?: ReactNode;
  /**
   * The parent sets `allow = true` just before it deliberately leaves the page (after a save or
   * a delete), so the "unsaved changes" prompt does not block that navigation.
   */
  leaveGuard: MutableRefObject<{ allow: boolean }>;
};

/** Only the fields that differ from the saved version, so unrelated settings are never overwritten. */
function diff(initial: RequestFormValues, current: RequestFormValues): Partial<RequestFormValues> {
  const changes: Partial<RequestFormValues> = {};
  if (current.name !== initial.name) changes.name = current.name;
  if (current.method !== initial.method) changes.method = current.method;
  if (current.urlTemplate !== initial.urlTemplate) changes.urlTemplate = current.urlTemplate;
  if (current.description !== initial.description) changes.description = current.description;
  if (stableJson(current.config) !== stableJson(initial.config)) changes.config = current.config;
  return changes;
}

const countProblems = (issues: Issues, prefix: string) =>
  [...Object.keys(issues.errors), ...Object.keys(issues.warnings)].filter((key) =>
    key.startsWith(prefix),
  ).length;

export function RequestForm({ initial, mode, saving, error, onSave, actions, leaveGuard }: Props) {
  const [values, setValues] = useState(initial);
  const [tab, setTab] = useState<TabId>('params');
  // The values as they were when Save was last clicked: server messages apply only to those.
  const [submitted, setSubmitted] = useState<string | null>(null);

  const changes = diff(initial, values);
  const dirty = Object.keys(changes).length > 0;
  const clientIssues = useMemo(() => validateRequestValues(values), [values]);

  // Messages from the server show only until the user edits something again.
  const serverErrors: Record<string, string> =
    error instanceof ApiError && submitted === stableJson(values)
      ? Object.fromEntries((error.details ?? []).map((d) => [d.field, d.message]))
      : {};
  const issues: Issues = {
    errors: { ...serverErrors, ...clientIssues.errors },
    warnings: clientIssues.warnings,
  };
  const errorCount = Object.keys(issues.errors).length;

  const generalError =
    error instanceof ApiError
      ? error.details?.length
        ? null
        : error.message
      : error
        ? 'Could not reach the server. Your changes are still here; try again.'
        : null;

  // Prompt before leaving the page with unsaved edits (links, back button, sign out).
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      dirty && !leaveGuard.current.allow && currentLocation.pathname !== nextLocation.pathname,
  );

  // Closing the tab or reloading cannot show a custom prompt, but the browser can ask.
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const set = <K extends keyof RequestFormValues>(key: K, value: RequestFormValues[K]) =>
    setValues((previous) => ({ ...previous, [key]: value }));
  const setConfig = (patch: Partial<RequestConfig>) =>
    setValues((previous) => ({ ...previous, config: { ...previous.config, ...patch } }));

  function changeTimeout(text: string) {
    setValues((previous) => {
      const config: RequestConfig = { ...previous.config };
      // Empty means "use the default", so the key is removed rather than set to a value.
      if (text === '') delete config.timeoutMs;
      else config.timeoutMs = Number(text);
      return { ...previous, config };
    });
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (errorCount > 0) return;
    setSubmitted(stableJson(values));
    onSave(values, changes);
  }

  const canSave = errorCount === 0 && (mode === 'create' || dirty) && !saving;

  const tabs: { id: TabId; label: string; count: number }[] = [
    { id: 'params', label: 'Params', count: values.config.queryParams.length },
    { id: 'headers', label: 'Headers', count: values.config.headers.length },
    { id: 'body', label: 'Body', count: values.config.body.type === 'none' ? 0 : 1 },
    { id: 'settings', label: 'Settings', count: values.config.timeoutMs === undefined ? 0 : 1 },
  ];
  const tabProblems: Record<TabId, number> = {
    params: countProblems(issues, 'config.queryParams'),
    headers: countProblems(issues, 'config.headers'),
    body: countProblems(issues, 'config.body'),
    settings: countProblems(issues, 'config.timeoutMs'),
  };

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

      {blocker.state === 'blocked' && (
        <div
          role="alertdialog"
          aria-label="Unsaved changes"
          className="rounded border border-amber-300 bg-amber-50 p-3 text-sm"
        >
          <p>You have unsaved changes. Leave without saving?</p>
          <div className="mt-2 flex gap-2">
            <button
              type="button"
              onClick={() => blocker.reset()}
              className="rounded bg-slate-900 px-3 py-1 text-white"
            >
              Keep editing
            </button>
            <button
              type="button"
              onClick={() => blocker.proceed()}
              className="rounded border border-slate-300 bg-white px-3 py-1"
            >
              Leave without saving
            </button>
          </div>
        </div>
      )}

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
          aria-invalid={Boolean(issues.errors['name'])}
          className="mt-1 w-full rounded border border-slate-300 px-3 py-2"
        />
        {issues.errors['name'] && (
          <p className="mt-1 text-sm text-red-700">{issues.errors['name']}</p>
        )}
      </div>

      <div className="flex items-start gap-2">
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
            aria-invalid={Boolean(issues.errors['urlTemplate'])}
            aria-describedby="req-url-message"
            className="mt-1 w-full rounded border border-slate-300 px-3 py-2 font-mono"
          />
          <div id="req-url-message">
            {issues.errors['urlTemplate'] && (
              <p className="mt-1 text-sm text-red-700">Error: {issues.errors['urlTemplate']}</p>
            )}
            {!issues.errors['urlTemplate'] && issues.warnings['urlTemplate'] && (
              <p className="mt-1 text-sm text-amber-700">
                Warning: {issues.warnings['urlTemplate']}
              </p>
            )}
          </div>
        </div>
        <div>
          <label htmlFor="req-env" className="block text-sm font-medium">
            Environment
          </label>
          <select
            id="req-env"
            disabled
            className="mt-1 rounded border border-slate-300 bg-slate-100 px-2 py-2"
          >
            <option>No environment</option>
          </select>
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
          rows={2}
          maxLength={2000}
          className="mt-1 w-full rounded border border-slate-300 px-3 py-2"
        />
      </div>

      <div>
        <div
          role="tablist"
          aria-label="Request configuration"
          className="flex gap-1 border-b border-slate-200"
        >
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              id={`tab-${item.id}`}
              aria-selected={tab === item.id}
              aria-controls={`panel-${item.id}`}
              onClick={() => setTab(item.id)}
              className={`-mb-px border-b-2 px-3 py-2 text-sm ${
                tab === item.id
                  ? 'border-slate-900 font-medium'
                  : 'border-transparent text-slate-600'
              }`}
            >
              {item.label}
              {item.count > 0 && (
                <span className="ml-1 text-xs text-slate-500">({item.count})</span>
              )}
              {tabProblems[item.id] > 0 && (
                <>
                  <span aria-hidden className="ml-1 text-amber-700">
                    ●
                  </span>
                  <span className="sr-only"> has problems</span>
                </>
              )}
            </button>
          ))}
        </div>

        <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} className="pt-4">
          {tab === 'params' && (
            <KeyValueEditor
              label="Parameter"
              basePath="config.queryParams"
              rows={values.config.queryParams}
              onChange={(queryParams) => setConfig({ queryParams })}
              issues={issues}
            />
          )}
          {tab === 'headers' && (
            <KeyValueEditor
              label="Header"
              basePath="config.headers"
              rows={values.config.headers}
              onChange={(headers) => setConfig({ headers })}
              issues={issues}
            />
          )}
          {tab === 'body' && (
            <BodyEditor
              body={values.config.body}
              onChange={(body) => setConfig({ body })}
              issues={issues}
            />
          )}
          {tab === 'settings' && (
            <div>
              <label htmlFor="req-timeout" className="block text-sm font-medium">
                Timeout (milliseconds)
              </label>
              <input
                id="req-timeout"
                type="number"
                min={MIN_TIMEOUT_MS}
                max={MAX_TIMEOUT_MS}
                step={1}
                value={values.config.timeoutMs ?? ''}
                onChange={(e) => changeTimeout(e.target.value)}
                placeholder={String(DEFAULT_TIMEOUT_MS)}
                aria-invalid={Boolean(issues.errors['config.timeoutMs'])}
                className="mt-1 w-40 rounded border border-slate-300 px-3 py-2"
              />
              <p className="mt-1 text-xs text-slate-600">
                Leave empty for the default of {DEFAULT_TIMEOUT_MS / 1000} seconds. Maximum{' '}
                {MAX_TIMEOUT_MS / 1000} seconds.
              </p>
              {issues.errors['config.timeoutMs'] && (
                <p className="mt-1 text-sm text-red-700">
                  Error: {issues.errors['config.timeoutMs']}
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      <p className="text-sm text-slate-600">
        Sending the request and viewing the response arrive in the next phases.
      </p>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="submit"
          disabled={!canSave}
          className="rounded bg-slate-900 px-4 py-2 text-white disabled:opacity-50"
        >
          {saving ? 'Saving…' : mode === 'create' ? 'Create request' : 'Save'}
        </button>
        {errorCount > 0 && (
          <span className="text-sm text-red-700">
            Fix {errorCount} {errorCount === 1 ? 'problem' : 'problems'} to save.
          </span>
        )}
        {actions}
      </div>
    </form>
  );
}
