import type { Issues } from '../validation';
import { jsonProblem } from '../validation';
import type { RequestBody } from '../types';
import { KeyValueEditor } from './KeyValueEditor';

type Props = {
  body: RequestBody;
  onChange: (body: RequestBody) => void;
  issues: Issues;
};

const TYPES = [
  { value: 'none', label: 'None' },
  { value: 'json', label: 'JSON' },
  { value: 'text', label: 'Text' },
  { value: 'form', label: 'Form (URL-encoded)' },
] as const;

const CONTENT_TYPES: Record<RequestBody['type'], string | null> = {
  none: null,
  json: 'application/json',
  text: 'text/plain',
  form: 'application/x-www-form-urlencoded',
};

/** Switching between JSON and Text keeps what was typed; switching elsewhere starts clean. */
function switchType(body: RequestBody, type: RequestBody['type']): RequestBody {
  if (type === body.type) return body;
  const text = body.type === 'json' || body.type === 'text' ? body.content : '';
  if (type === 'json' || type === 'text') return { type, content: text };
  if (type === 'form') return { type: 'form', fields: [] };
  return { type: 'none' };
}

export function BodyEditor({ body, onChange, issues }: Props) {
  const contentPath = 'config.body.content';
  const warning = issues.warnings[contentPath];
  const error = issues.errors[contentPath];
  const jsonValid =
    body.type === 'json' && body.content.trim() !== '' && !jsonProblem(body.content);

  return (
    <div className="space-y-3">
      <fieldset>
        <legend className="text-sm font-medium">Body type</legend>
        <div className="mt-1 flex flex-wrap gap-4">
          {TYPES.map((option) => (
            <label key={option.value} className="flex items-center gap-1 text-sm">
              <input
                type="radio"
                name="body-type"
                value={option.value}
                checked={body.type === option.value}
                onChange={() => onChange(switchType(body, option.value))}
              />
              {option.label}
            </label>
          ))}
        </div>
      </fieldset>

      {CONTENT_TYPES[body.type] && (
        <p className="text-xs text-slate-600">
          Default content type: <code>{CONTENT_TYPES[body.type]}</code>
        </p>
      )}

      {body.type === 'none' && <p className="text-sm text-slate-600">This request has no body.</p>}

      {(body.type === 'json' || body.type === 'text') && (
        <div>
          <label htmlFor="body-content" className="block text-sm font-medium">
            Body content
          </label>
          <textarea
            id="body-content"
            value={body.content}
            onChange={(e) => onChange({ type: body.type, content: e.target.value })}
            rows={12}
            spellCheck={false}
            aria-invalid={Boolean(error)}
            className="mt-1 w-full rounded border border-slate-300 px-3 py-2 font-mono text-sm"
          />
          <div className="mt-1 flex items-center gap-3">
            {body.type === 'json' && (
              <button
                type="button"
                disabled={!jsonValid}
                onClick={() =>
                  // Formatting only ever changes whitespace, and only when the text is valid JSON.
                  onChange({
                    type: 'json',
                    content: JSON.stringify(JSON.parse(body.content), null, 2),
                  })
                }
                className="rounded border border-slate-300 px-3 py-1 text-sm disabled:opacity-50"
              >
                Format JSON
              </button>
            )}
            {jsonValid && <span className="text-sm text-green-800">Valid JSON</span>}
            {warning && <span className="text-sm text-amber-700">Warning: {warning}</span>}
            {error && <span className="text-sm text-red-700">Error: {error}</span>}
          </div>
        </div>
      )}

      {body.type === 'form' && (
        <KeyValueEditor
          label="Field"
          basePath="config.body.fields"
          rows={body.fields}
          onChange={(fields) => onChange({ type: 'form', fields })}
          issues={issues}
        />
      )}
    </div>
  );
}
