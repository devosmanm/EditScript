import { MAX_ROWS } from '../limits';
import type { Issues } from '../validation';
import type { KeyValueRow } from '../types';

type Props = {
  /** Plural name used in labels, for example "Header". */
  label: string;
  /** Path prefix that matches validation and server error keys, for example "config.headers". */
  basePath: string;
  rows: KeyValueRow[];
  onChange: (rows: KeyValueRow[]) => void;
  /** Problems from the form (client checks) and the server, keyed by path. */
  issues: Issues;
  keyPlaceholder?: string;
  valuePlaceholder?: string;
};

/** Editable rows with an enable checkbox, so a value can be switched off without losing it. */
export function KeyValueEditor({
  label,
  basePath,
  rows,
  onChange,
  issues,
  keyPlaceholder = 'Name',
  valuePlaceholder = 'Value',
}: Props) {
  const update = (index: number, patch: Partial<KeyValueRow>) =>
    onChange(rows.map((row, i) => (i === index ? { ...row, ...patch } : row)));

  return (
    <div>
      {rows.length === 0 && (
        <p className="mb-2 text-sm text-slate-600">No {label.toLowerCase()}s yet.</p>
      )}

      <ul className="space-y-2">
        {rows.map((row, index) => {
          const keyPath = `${basePath}.${index}.key`;
          const valuePath = `${basePath}.${index}.value`;
          const messages = [
            issues.errors[keyPath] && { kind: 'Error', text: issues.errors[keyPath] },
            issues.errors[valuePath] && { kind: 'Error', text: issues.errors[valuePath] },
            issues.warnings[keyPath] && { kind: 'Warning', text: issues.warnings[keyPath] },
          ].filter((message): message is { kind: string; text: string } => Boolean(message));
          const hasError = Boolean(issues.errors[keyPath] || issues.errors[valuePath]);

          return (
            <li key={index}>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={row.enabled}
                  onChange={(e) => update(index, { enabled: e.target.checked })}
                  aria-label={`Enable ${label.toLowerCase()} ${index + 1}`}
                />
                <input
                  value={row.key}
                  onChange={(e) => update(index, { key: e.target.value })}
                  placeholder={keyPlaceholder}
                  aria-label={`${label} name ${index + 1}`}
                  aria-invalid={hasError}
                  spellCheck={false}
                  className="w-1/3 rounded border border-slate-300 px-2 py-1 font-mono text-sm"
                />
                <input
                  value={row.value}
                  onChange={(e) => update(index, { value: e.target.value })}
                  placeholder={valuePlaceholder}
                  aria-label={`${label} value ${index + 1}`}
                  aria-invalid={hasError}
                  spellCheck={false}
                  className="flex-1 rounded border border-slate-300 px-2 py-1 font-mono text-sm"
                />
                <button
                  type="button"
                  onClick={() => onChange(rows.filter((_, i) => i !== index))}
                  aria-label={`Remove ${label.toLowerCase()} ${index + 1}`}
                  className="rounded border border-slate-300 px-2 py-1 text-sm"
                >
                  ✕
                </button>
              </div>
              {messages.map((message) => (
                <p
                  key={message.text}
                  className={`ml-6 mt-1 text-xs ${message.kind === 'Error' ? 'text-red-700' : 'text-amber-700'}`}
                >
                  {message.kind}: {message.text}
                </p>
              ))}
            </li>
          );
        })}
      </ul>

      <button
        type="button"
        onClick={() => onChange([...rows, { key: '', value: '', enabled: true }])}
        disabled={rows.length >= MAX_ROWS}
        className="mt-3 rounded border border-slate-300 px-3 py-1 text-sm disabled:opacity-50"
      >
        Add {label.toLowerCase()}
      </button>
      {rows.length >= MAX_ROWS && (
        <p className="mt-1 text-xs text-slate-600">At most {MAX_ROWS} rows.</p>
      )}
    </div>
  );
}
