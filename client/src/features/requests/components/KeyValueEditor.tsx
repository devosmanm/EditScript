import { useScopedId } from '../../../components/id-scope';
import { MAX_ROWS } from '../limits';
import type { Issues } from '../validation';
import { SECRET_MASK, type KeyValueRow } from '../types';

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

/** The row with its stored credential let go: the user is about to type a new value. */
function replaced(row: KeyValueRow): KeyValueRow {
  return { key: row.key, value: '', enabled: row.enabled };
}

/** A row showing a stored credential: its real text is never in the browser. */
const isStored = (row: KeyValueRow) => row.value === SECRET_MASK || row.secretId !== undefined;

/** A copy of the row right after it. A copy never carries a stored credential's id. */
function duplicateRow(rows: KeyValueRow[], index: number): KeyValueRow[] {
  const row = rows[index];
  if (!row || isStored(row)) return rows;
  return [
    ...rows.slice(0, index + 1),
    { key: row.key, value: row.value, enabled: row.enabled },
    ...rows.slice(index + 1),
  ];
}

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
  const sid = useScopedId();
  const update = (index: number, patch: Partial<KeyValueRow>) =>
    onChange(rows.map((row, i) => (i === index ? { ...row, ...patch } : row)));

  return (
    <div>
      {rows.length === 0 && <p className="field-hint mb-2">No {label.toLowerCase()}s yet.</p>}

      {rows.length > 0 && (
        // Visual column titles only: every field below already has its own accessible name.
        <div
          aria-hidden
          className="mb-1 flex items-center gap-2 text-xs font-medium text-fg-secondary"
        >
          <span className="w-4 shrink-0 text-center">On</span>
          <span className="w-1/3">Name</span>
          <span className="flex-1">Value</span>
          <span className="w-[4.75rem] shrink-0 text-right">Actions</span>
        </div>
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
          const messageId = sid(`${basePath}-${index}-message`);
          const describedBy = messages.length > 0 ? messageId : undefined;

          return (
            <li key={index}>
              <div
                className={`flex items-center gap-2 transition-opacity ${row.enabled ? '' : 'opacity-60'}`}
              >
                <input
                  type="checkbox"
                  checked={row.enabled}
                  onChange={(e) => update(index, { enabled: e.target.checked })}
                  aria-label={`Enable ${label.toLowerCase()} ${index + 1}`}
                  className="size-4 shrink-0 accent-brand-600"
                />
                <input
                  value={row.key}
                  onChange={(e) => update(index, { key: e.target.value })}
                  placeholder={keyPlaceholder}
                  aria-label={`${label} name ${index + 1}`}
                  aria-invalid={hasError}
                  aria-describedby={describedBy}
                  spellCheck={false}
                  className="input input-mono input-sm w-1/3"
                />
                {row.value === SECRET_MASK ? (
                  // A stored credential: the browser never has the real text. It is kept as it is
                  // (mask and secretId go back to the server unchanged) unless the user replaces it.
                  <>
                    <input
                      type="password"
                      readOnly
                      value={SECRET_MASK}
                      aria-label={`${label} value ${index + 1} (stored securely)`}
                      className="input input-mono input-sm flex-1"
                    />
                    <span className="field-hint shrink-0 text-xs">Stored securely</span>
                    <button
                      type="button"
                      onClick={() => onChange(rows.map((r, i) => (i === index ? replaced(r) : r)))}
                      aria-label={`Replace ${label.toLowerCase()} value ${index + 1}`}
                      className="btn btn-secondary btn-sm"
                    >
                      Replace
                    </button>
                  </>
                ) : (
                  <input
                    value={row.value}
                    onChange={(e) => update(index, { value: e.target.value })}
                    placeholder={valuePlaceholder}
                    aria-label={`${label} value ${index + 1}`}
                    aria-invalid={hasError}
                    aria-describedby={describedBy}
                    spellCheck={false}
                    className="input input-mono input-sm flex-1"
                  />
                )}
                <span className="flex w-[4.75rem] shrink-0 justify-end gap-1">
                  <button
                    type="button"
                    onClick={() => onChange(duplicateRow(rows, index))}
                    disabled={rows.length >= MAX_ROWS || isStored(row)}
                    aria-label={`Duplicate ${label.toLowerCase()} ${index + 1}`}
                    title={
                      isStored(row)
                        ? 'A stored secret cannot be duplicated. Replace it first.'
                        : 'Duplicate this row'
                    }
                    className="btn btn-secondary btn-sm px-2"
                  >
                    <span aria-hidden>⧉</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onChange(rows.filter((_, i) => i !== index))}
                    aria-label={`Remove ${label.toLowerCase()} ${index + 1}`}
                    className="btn btn-secondary btn-sm px-2"
                  >
                    <span aria-hidden>✕</span>
                  </button>
                </span>
              </div>
              <div id={messageId}>
                {messages.map((message) => (
                  <p
                    key={message.text}
                    className={`ml-6 mt-1 text-xs ${message.kind === 'Error' ? 'text-danger' : 'text-warning'}`}
                  >
                    {message.kind}: {message.text}
                  </p>
                ))}
              </div>
            </li>
          );
        })}
      </ul>

      <button
        type="button"
        onClick={() => onChange([...rows, { key: '', value: '', enabled: true }])}
        disabled={rows.length >= MAX_ROWS}
        className="btn btn-secondary btn-sm mt-3"
      >
        Add {label.toLowerCase()}
      </button>
      {rows.length >= MAX_ROWS && (
        <p className="field-hint mt-1 text-xs">At most {MAX_ROWS} rows.</p>
      )}
    </div>
  );
}
