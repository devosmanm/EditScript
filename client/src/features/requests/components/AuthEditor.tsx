import { useState } from 'react';
import { useScopedId } from '../../../components/id-scope';
import {
  apiKeyProblems,
  basicValue,
  describeAuthorization,
  isVariableReference,
  sendsOverHttp,
  withAuthorization,
  withRow,
  type ApiKeyProblems,
} from '../auth-helper';
import type { KeyValueRow } from '../types';

type Mode = 'none' | 'bearer' | 'basic' | 'apikey';

type Props = {
  headers: KeyValueRow[];
  queryParams: KeyValueRow[];
  urlTemplate: string;
  onChange: (patch: { headers?: KeyValueRow[]; queryParams?: KeyValueRow[] }) => void;
  /** Lets "Added to Headers" lead the user to the row. */
  onShowTab: (tab: 'headers' | 'params') => void;
};

const MODES: { value: Mode; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'bearer', label: 'Bearer token' },
  { value: 'basic', label: 'Basic' },
  { value: 'apikey', label: 'API key' },
];

/**
 * A helper for the Authorization header and API keys. It only reads and writes the request's
 * ordinary header and parameter rows: the request has no separate "auth" setting. Typed
 * credentials end up in the Authorization header, which the server stores encrypted and returns
 * masked. Using a {{variable}} instead is safer and is suggested everywhere.
 */
export function AuthEditor({ headers, queryParams, urlTemplate, onChange, onShowTab }: Props) {
  const state = describeAuthorization(headers);
  const [mode, setMode] = useState<Mode>(
    state.kind === 'bearer'
      ? 'bearer'
      : state.kind === 'none' || state.kind === 'stored' || state.kind === 'other'
        ? 'none'
        : 'basic',
  );
  // After "Replace" on a stored credential, the fields start empty.
  const [replacing, setReplacing] = useState(false);

  const setAuthorization = (value: string | null) => {
    setReplacing(false);
    onChange({ headers: withAuthorization(headers, value) });
  };
  const hasCredential = state.kind !== 'none';

  return (
    <div className="space-y-4">
      <fieldset>
        <legend className="field-label">Authentication type</legend>
        <div className="mt-1 flex flex-wrap gap-4">
          {MODES.map((option) => (
            <label
              key={option.value}
              className="flex items-center gap-1.5 text-sm text-neutral-800"
            >
              <input
                type="radio"
                name="auth-type"
                value={option.value}
                checked={mode === option.value}
                onChange={() => setMode(option.value)}
                className="size-4 accent-brand-600"
              />
              {option.label}
            </label>
          ))}
        </div>
      </fieldset>

      <CurrentCredential state={state} onRemove={() => setAuthorization(null)} />

      {hasCredential && sendsOverHttp(urlTemplate) && (
        <p role="alert" className="notice notice-warning text-sm">
          This request goes to an <code>http://</code> address, so its credentials would be sent
          without encryption. Use <code>https://</code> for anything outside your own machine.
        </p>
      )}

      {mode === 'none' && (
        <p className="field-hint">
          Choose a type to add credentials. Nothing is added until you enter a value.
        </p>
      )}

      {mode === 'bearer' && (
        <BearerForm
          state={state}
          replacing={replacing}
          onReplace={() => setReplacing(true)}
          onToken={(token) => setAuthorization(token === '' ? null : `Bearer ${token}`)}
        />
      )}

      {mode === 'basic' && (
        <BasicForm
          state={state}
          replacing={replacing}
          onReplace={() => setReplacing(true)}
          onValue={setAuthorization}
        />
      )}

      {mode === 'apikey' && (
        <ApiKeyForm
          onAddHeader={(name, value) => {
            onChange({ headers: withRow(headers, name, value) });
            onShowTab('headers');
          }}
          onAddParameter={(name, value) => {
            onChange({ queryParams: withRow(queryParams, name, value) });
            onShowTab('params');
          }}
        />
      )}
    </div>
  );
}

function CurrentCredential({
  state,
  onRemove,
}: {
  state: ReturnType<typeof describeAuthorization>;
  onRemove: () => void;
}) {
  const text =
    state.kind === 'none'
      ? 'This request has no Authorization header.'
      : state.kind === 'stored'
        ? 'An Authorization credential is stored securely. Its value is never shown again.'
        : state.kind === 'bearer'
          ? 'The Authorization header holds a Bearer token.'
          : state.kind === 'basic' || state.kind === 'basicVariable'
            ? 'The Authorization header holds Basic credentials.'
            : 'The Authorization header has a custom value. Edit it on the Headers tab.';
  return (
    <div role="status" className="rounded-md bg-surface-muted px-3 py-2 text-sm">
      <p>
        {text}
        {state.kind !== 'none' && !state.enabled && ' It is switched off.'}
      </p>
      {state.kind !== 'none' && (
        <button type="button" onClick={onRemove} className="link mt-1 text-xs">
          Remove the Authorization header
        </button>
      )}
    </div>
  );
}

function RevealInput({
  id,
  label,
  value,
  onChange,
  describedBy,
  invalid,
  autoComplete,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  describedBy?: string | undefined;
  invalid?: boolean;
  autoComplete?: string;
}) {
  const [shown, setShown] = useState(false);
  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      <div className="mt-1 flex gap-2">
        <input
          id={id}
          type={shown ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete ?? 'off'}
          spellCheck={false}
          aria-describedby={describedBy}
          aria-invalid={invalid}
          className="input input-mono"
        />
        <button
          type="button"
          onClick={() => setShown((v) => !v)}
          aria-pressed={shown}
          className="btn btn-secondary"
        >
          {shown ? 'Hide' : 'Show'}
        </button>
      </div>
    </div>
  );
}

function StoredNotice({ onReplace }: { onReplace: () => void }) {
  return (
    <div className="flex flex-wrap items-center gap-3 text-sm">
      <span className="field-hint">A credential is stored securely.</span>
      <button type="button" onClick={onReplace} className="btn btn-secondary btn-sm">
        Replace
      </button>
    </div>
  );
}

function BearerForm({
  state,
  replacing,
  onReplace,
  onToken,
}: {
  state: ReturnType<typeof describeAuthorization>;
  replacing: boolean;
  onReplace: () => void;
  onToken: (token: string) => void;
}) {
  const sid = useScopedId();
  if (state.kind === 'stored' && !replacing) return <StoredNotice onReplace={onReplace} />;
  const token = state.kind === 'bearer' ? state.token : '';
  return (
    <div className="max-w-xl space-y-2">
      <RevealInput
        id={sid('auth-bearer')}
        label="Token"
        value={token}
        onChange={onToken}
        describedBy={sid('auth-bearer-hint')}
      />
      <p id={sid('auth-bearer-hint')} className="field-hint text-xs">
        Best: a variable such as <code>{'{{apiToken}}'}</code>, ideally a secret variable. A token
        typed here is saved encrypted and shown masked afterwards.
        {state.kind !== 'none' && state.kind !== 'bearer' && state.kind !== 'stored'
          ? ' Entering a token replaces the current Authorization header.'
          : ''}
      </p>
    </div>
  );
}

function BasicForm({
  state,
  replacing,
  onReplace,
  onValue,
}: {
  state: ReturnType<typeof describeAuthorization>;
  replacing: boolean;
  onReplace: () => void;
  onValue: (value: string | null) => void;
}) {
  const sid = useScopedId();
  const [useVariable, setUseVariable] = useState(state.kind === 'basicVariable');
  const [reference, setReference] = useState(state.kind === 'basicVariable' ? state.reference : '');
  const [referenceProblem, setReferenceProblem] = useState<string | null>(null);
  const [usernameProblem, setUsernameProblem] = useState<string | null>(null);

  if (state.kind === 'stored' && !replacing) return <StoredNotice onReplace={onReplace} />;
  const username = state.kind === 'basic' ? state.username : '';
  const password = state.kind === 'basic' ? state.password : '';

  function write(nextUsername: string, nextPassword: string) {
    if (nextUsername === '' && nextPassword === '') {
      setUsernameProblem(null);
      onValue(null);
      return;
    }
    const value = basicValue(nextUsername, nextPassword);
    if (value === null) {
      setUsernameProblem('A username cannot contain a colon (:).');
      return;
    }
    setUsernameProblem(null);
    onValue(value);
  }

  return (
    <div className="max-w-xl space-y-3">
      <div className="flex flex-wrap gap-4">
        {[
          { id: false, label: 'Username and password' },
          { id: true, label: 'A variable' },
        ].map((option) => (
          <label
            key={String(option.id)}
            className="flex items-center gap-1.5 text-sm text-neutral-800"
          >
            <input
              type="radio"
              name="basic-source"
              checked={useVariable === option.id}
              onChange={() => setUseVariable(option.id)}
              className="size-4 accent-brand-600"
            />
            {option.label}
          </label>
        ))}
      </div>

      {useVariable ? (
        <div>
          <label htmlFor={sid('auth-basic-variable')} className="field-label">
            Variable holding the encoded credentials
          </label>
          <input
            id={sid('auth-basic-variable')}
            value={reference}
            onChange={(e) => {
              const text = e.target.value;
              setReference(text);
              if (text.trim() === '') {
                setReferenceProblem(null);
                onValue(null);
              } else if (isVariableReference(text)) {
                setReferenceProblem(null);
                onValue(`Basic ${text.trim()}`);
              } else {
                setReferenceProblem('Enter a variable such as {{basicCredentials}}.');
              }
            }}
            placeholder="{{basicCredentials}}"
            spellCheck={false}
            aria-invalid={referenceProblem !== null}
            aria-describedby={sid('auth-basic-variable-hint')}
            className="input input-mono mt-1"
          />
          <p
            id={sid('auth-basic-variable-hint')}
            className={`mt-1 text-xs ${referenceProblem ? 'text-danger' : 'field-hint'}`}
          >
            {referenceProblem ??
              'Store the base64 text of username:password as a secret variable. The request then sends “Basic ” followed by that variable.'}
          </p>
        </div>
      ) : (
        <>
          <div>
            <label htmlFor={sid('auth-basic-user')} className="field-label">
              Username
            </label>
            <input
              id={sid('auth-basic-user')}
              value={username}
              onChange={(e) => write(e.target.value, password)}
              autoComplete="off"
              spellCheck={false}
              aria-invalid={usernameProblem !== null}
              aria-describedby={usernameProblem ? sid('auth-basic-user-problem') : undefined}
              className="input input-mono mt-1"
            />
            {usernameProblem && (
              <p id={sid('auth-basic-user-problem')} className="mt-1 text-xs text-danger">
                {usernameProblem}
              </p>
            )}
          </div>
          <RevealInput
            id={sid('auth-basic-password')}
            label="Password"
            value={password}
            onChange={(value) => write(username, value)}
            describedBy={sid('auth-basic-hint')}
            autoComplete="new-password"
          />
          <p id={sid('auth-basic-hint')} className="field-hint text-xs">
            The username and password are encoded in your browser and saved encrypted. After saving
            they are shown masked and cannot be read back. Variables are not filled in inside the
            encoded text: to use a secret variable, choose “A variable”.
          </p>
        </>
      )}
    </div>
  );
}

function ApiKeyForm({
  onAddHeader,
  onAddParameter,
}: {
  onAddHeader: (name: string, value: string) => void;
  onAddParameter: (name: string, value: string) => void;
}) {
  const sid = useScopedId();
  const [where, setWhere] = useState<'header' | 'query'>('header');
  const [name, setName] = useState('X-API-Key');
  const [value, setValue] = useState('');
  const [problems, setProblems] = useState<ApiKeyProblems>({});
  const [added, setAdded] = useState<string | null>(null);

  function add() {
    const found = apiKeyProblems(where, name, value);
    setProblems(found);
    if (found.name || found.value) {
      setAdded(null);
      return;
    }
    if (where === 'header') onAddHeader(name, value);
    else onAddParameter(name, value);
    setAdded(`Added “${name.trim()}” to ${where === 'header' ? 'Headers' : 'Params'}.`);
    setValue('');
  }

  return (
    <div className="max-w-xl space-y-3">
      <div className="flex flex-wrap gap-4">
        {(
          [
            ['header', 'Send in a header'],
            ['query', 'Send in the query string'],
          ] as const
        ).map(([id, label]) => (
          <label key={id} className="flex items-center gap-1.5 text-sm text-neutral-800">
            <input
              type="radio"
              name="apikey-where"
              checked={where === id}
              onChange={() => {
                setWhere(id);
                setName(id === 'header' ? 'X-API-Key' : 'api_key');
                setProblems({});
                setAdded(null);
              }}
              className="size-4 accent-brand-600"
            />
            {label}
          </label>
        ))}
      </div>

      <div>
        <label htmlFor={sid('apikey-name')} className="field-label">
          {where === 'header' ? 'Header name' : 'Parameter name'}
        </label>
        <input
          id={sid('apikey-name')}
          value={name}
          onChange={(e) => setName(e.target.value)}
          spellCheck={false}
          aria-invalid={Boolean(problems.name)}
          aria-describedby={problems.name ? sid('apikey-name-problem') : undefined}
          className="input input-mono mt-1"
        />
        {problems.name && (
          <p id={sid('apikey-name-problem')} className="mt-1 text-xs text-danger">
            {problems.name}
          </p>
        )}
      </div>

      <div>
        <RevealInput
          id={sid('apikey-value')}
          label="Key"
          value={value}
          onChange={setValue}
          describedBy={sid('apikey-value-hint')}
          invalid={Boolean(problems.value)}
        />
        <p
          id={sid('apikey-value-hint')}
          className={`mt-1 text-xs ${problems.value ? 'text-danger' : 'field-hint'}`}
        >
          {problems.value ??
            'Best: a variable such as {{apiKey}}. A key typed here is only accepted in headers the server stores encrypted.'}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={add} className="btn btn-secondary">
          {where === 'header' ? 'Add header' : 'Add parameter'}
        </button>
        {added && (
          <span role="status" className="text-sm text-success">
            <span aria-hidden>✓ </span>
            {added}
          </span>
        )}
      </div>
      <p className="field-hint text-xs">
        The row is added to the request like any other. API key rows are not remembered as a type:
        edit or remove them on the Headers or Params tab.
      </p>
    </div>
  );
}
