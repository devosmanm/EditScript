import {
  useEffect,
  useMemo,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type MutableRefObject,
  type ReactNode,
} from 'react';
import { useBlocker } from 'react-router-dom';
import { ApiError } from '../../../lib/api-client';
import {
  EnvironmentSelector,
  placeholdersIn,
  resolveForDisplay,
  type ActiveEnvironment,
} from '../../environments';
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
  /** The environment whose variables fill {{placeholders}} (see the environments feature). */
  environment: ActiveEnvironment;
  /** Sending is optional: the editor shows a Send button only when the page supplies this. */
  send?: {
    onSend: (values: RequestFormValues) => void;
    onCancel: () => void;
    sending: boolean;
  };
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

export function RequestForm({
  initial,
  mode,
  saving,
  error,
  onSave,
  actions,
  environment,
  send,
  leaveGuard,
}: Props) {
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

  // Variables: which {{names}} the request uses, and what the chosen environment makes of them.
  const urlResolution = resolveForDisplay(values.urlTemplate, environment.current);
  const usedNames = useMemo(() => {
    const { config } = values;
    const texts = [
      values.urlTemplate,
      ...config.headers.filter((r) => r.enabled).map((r) => r.value),
      ...config.queryParams.filter((r) => r.enabled).flatMap((r) => [r.key, r.value]),
      config.body.type === 'json' || config.body.type === 'text'
        ? config.body.content
        : config.body.type === 'form'
          ? config.body.fields.filter((r) => r.enabled).flatMap((r) => [r.key, r.value])
          : [],
    ].flat();
    return [...new Set(texts.flatMap((text) => placeholdersIn(text)))];
  }, [values]);
  const definedNames = new Set(environment.current?.variables.map((variable) => variable.key));
  const undefinedNames = environment.current
    ? usedNames.filter((name) => !definedNames.has(name))
    : usedNames;
  const placeholderNote =
    usedNames.length === 0
      ? null
      : environment.id === null
        ? `Uses variables (${usedNames.join(', ')}). Choose an environment to fill them in.`
        : environment.current && undefinedNames.length > 0
          ? `Not defined in "${environment.current.name}": ${undefinedNames.join(', ')}.`
          : null;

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
  // Sending needs a URL and nothing the server would refuse; unfinished drafts can still be saved.
  // The name matters only for saving, so it never blocks a send.
  const sendErrors = Object.keys(issues.errors).filter((key) => key !== 'name').length;
  const canSend =
    Boolean(send) && !send?.sending && sendErrors === 0 && values.urlTemplate.trim() !== '';

  function handleSend() {
    if (send && canSend) send.onSend(values);
  }

  // Ctrl+Enter (Cmd+Enter on a Mac) sends from anywhere in the editor.
  function handleKeyDown(event: KeyboardEvent<HTMLFormElement>) {
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      handleSend();
    }
  }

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
    <form onSubmit={handleSubmit} onKeyDown={handleKeyDown} className="space-y-4" noValidate>
      <div className="flex items-center gap-3">
        <h1 className="text-2xl font-semibold">{mode === 'create' ? 'New request' : 'Request'}</h1>
        {dirty && mode === 'edit' && (
          <span
            role="status"
            className="rounded-full bg-warning-soft px-2.5 py-0.5 text-xs font-medium text-warning"
          >
            ● Unsaved changes
          </span>
        )}
      </div>

      {blocker.state === 'blocked' && (
        <div role="alertdialog" aria-label="Unsaved changes" className="notice notice-warning">
          <p>You have unsaved changes. Leave without saving?</p>
          <div className="mt-2 flex gap-2">
            <button
              type="button"
              onClick={() => blocker.reset()}
              className="btn btn-primary btn-sm"
            >
              Keep editing
            </button>
            <button
              type="button"
              onClick={() => blocker.proceed()}
              className="btn btn-secondary btn-sm"
            >
              Leave without saving
            </button>
          </div>
        </div>
      )}

      {generalError && (
        <p role="alert" className="notice notice-danger">
          {generalError}
        </p>
      )}

      <div>
        <label htmlFor="req-name" className="field-label">
          Name
        </label>
        <input
          id="req-name"
          value={values.name}
          onChange={(e) => set('name', e.target.value)}
          maxLength={120}
          aria-invalid={Boolean(issues.errors['name'])}
          className="input mt-1"
        />
        {issues.errors['name'] && (
          <p className="mt-1 text-sm text-danger">{issues.errors['name']}</p>
        )}
      </div>

      <div className="card flex flex-wrap items-start gap-3 p-4">
        <div>
          <label htmlFor="req-method" className="field-label">
            Method
          </label>
          <select
            id="req-method"
            value={values.method}
            onChange={(e) => set('method', e.target.value as HttpMethod)}
            className="input input-mono mt-1 w-auto pr-8 font-semibold text-brand-800"
          >
            {HTTP_METHODS.map((method) => (
              <option key={method} value={method}>
                {method}
              </option>
            ))}
          </select>
        </div>
        <div className="min-w-64 flex-1">
          <label htmlFor="req-url" className="field-label">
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
            className="input input-mono mt-1"
          />
          <div id="req-url-message">
            {issues.errors['urlTemplate'] && (
              <p className="mt-1 text-sm text-danger">Error: {issues.errors['urlTemplate']}</p>
            )}
            {!issues.errors['urlTemplate'] && issues.warnings['urlTemplate'] && (
              <p className="mt-1 text-sm text-warning">Warning: {issues.warnings['urlTemplate']}</p>
            )}
            {placeholderNote && (
              <p className="mt-1 text-sm text-warning">Warning: {placeholderNote}</p>
            )}
            {urlResolution.preview !== null && urlResolution.unresolved.length === 0 && (
              <p className="mt-1 break-all font-mono text-xs text-fg-secondary">
                Resolves to: {urlResolution.preview}
              </p>
            )}
          </div>
        </div>
        {send && (
          <div className="self-end">
            {send.sending ? (
              <button type="button" onClick={send.onCancel} className="btn btn-secondary">
                Cancel
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSend}
                disabled={!canSend}
                aria-keyshortcuts="Control+Enter"
                title="Send (Ctrl+Enter)"
                className="btn btn-primary"
              >
                Send
              </button>
            )}
          </div>
        )}
        <EnvironmentSelector active={environment} />
      </div>

      <div>
        <label htmlFor="req-description" className="field-label">
          Description
        </label>
        <textarea
          id="req-description"
          value={values.description}
          onChange={(e) => set('description', e.target.value)}
          rows={2}
          maxLength={2000}
          className="input mt-1"
        />
      </div>

      <div className="card px-4 pb-4 pt-2">
        <div
          role="tablist"
          aria-label="Request configuration"
          className="flex gap-1 border-b border-line"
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
              className={`-mb-px rounded-t-md border-b-2 px-3 py-2 text-sm transition-colors ${
                tab === item.id
                  ? 'border-brand-600 font-medium text-brand-700'
                  : 'border-transparent text-fg-secondary hover:text-fg'
              }`}
            >
              {item.label}
              {item.count > 0 && <span className="ml-1 text-xs text-fg-muted">({item.count})</span>}
              {tabProblems[item.id] > 0 && (
                <>
                  <span aria-hidden className="ml-1 text-warning">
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
              <label htmlFor="req-timeout" className="field-label">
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
                className="input mt-1 w-40"
              />
              <p className="field-hint mt-1 text-xs">
                Leave empty for the default of {DEFAULT_TIMEOUT_MS / 1000} seconds. Maximum{' '}
                {MAX_TIMEOUT_MS / 1000} seconds.
              </p>
              {issues.errors['config.timeoutMs'] && (
                <p className="mt-1 text-sm text-danger">
                  Error: {issues.errors['config.timeoutMs']}
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {send && (
        <p className="field-hint">
          Send runs what is in the editor now, saved or not.
          {mode === 'edit' && dirty ? ' You have unsaved changes: they are what gets sent.' : ''}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <button type="submit" disabled={!canSave} className="btn btn-primary">
          {saving ? 'Saving…' : mode === 'create' ? 'Create request' : 'Save'}
        </button>
        {errorCount > 0 && (
          <span className="text-sm text-danger">
            Fix {errorCount} {errorCount === 1 ? 'problem' : 'problems'} to save.
          </span>
        )}
        {actions}
      </div>
    </form>
  );
}
