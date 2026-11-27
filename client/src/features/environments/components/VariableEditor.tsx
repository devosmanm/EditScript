import { SECRET_MASK } from '../../../lib/secret-mask';
import { MAX_VARIABLES, type Variable } from '../types';

type Props = {
  variables: Variable[];
  onChange: (variables: Variable[]) => void;
  /** Problems from the form and the server, keyed by path (for example "variables.0.key"). */
  errors: Record<string, string>;
};

/** A variable the server already holds as a secret, which the browser only has as the mask. */
const isStoredSecret = (variable: Variable) => variable.isSecret && variable.value === SECRET_MASK;

/**
 * Editable variables. A secret is typed into a hidden field and, once saved, is shown only as
 * "Stored securely": it cannot be read back, only replaced or removed.
 */
export function VariableEditor({ variables, onChange, errors }: Props) {
  const update = (index: number, patch: Partial<Variable>) =>
    onChange(variables.map((variable, i) => (i === index ? { ...variable, ...patch } : variable)));

  return (
    <div>
      {variables.length === 0 && <p className="field-hint mb-2">No variables yet.</p>}

      <ul className="space-y-2">
        {variables.map((variable, index) => {
          const keyError = errors[`variables.${index}.key`];
          const valueError = errors[`variables.${index}.value`];
          const stored = isStoredSecret(variable);
          const number = index + 1;

          return (
            <li key={variable.id ?? `new-${index}`}>
              <div className="flex items-center gap-2">
                <input
                  value={variable.key}
                  onChange={(e) => update(index, { key: e.target.value })}
                  placeholder="Name"
                  aria-label={`Variable name ${number}`}
                  aria-invalid={Boolean(keyError)}
                  spellCheck={false}
                  className="input input-mono input-sm w-1/3"
                />
                {stored ? (
                  <>
                    <input
                      type="password"
                      readOnly
                      value={SECRET_MASK}
                      aria-label={`Variable value ${number} (stored securely)`}
                      className="input input-mono input-sm flex-1"
                    />
                    <span className="field-hint shrink-0 text-xs">Stored securely</span>
                    <button
                      type="button"
                      onClick={() => update(index, { value: '' })}
                      aria-label={`Replace variable value ${number}`}
                      className="btn btn-secondary btn-sm"
                    >
                      Replace
                    </button>
                  </>
                ) : (
                  <input
                    type={variable.isSecret ? 'password' : 'text'}
                    value={variable.value}
                    onChange={(e) => update(index, { value: e.target.value })}
                    placeholder={variable.isSecret ? 'Secret value' : 'Value'}
                    aria-label={`Variable value ${number}`}
                    aria-invalid={Boolean(valueError)}
                    autoComplete="off"
                    spellCheck={false}
                    className="input input-mono input-sm flex-1"
                  />
                )}
                <label className="flex shrink-0 items-center gap-1 text-xs text-fg-secondary">
                  <input
                    type="checkbox"
                    checked={variable.isSecret}
                    // A stored secret cannot be turned into a visible value: that would reveal it.
                    disabled={stored}
                    onChange={(e) => update(index, { isSecret: e.target.checked })}
                    aria-label={`Variable ${number} is secret`}
                    className="size-4 accent-brand-600"
                  />
                  Secret
                </label>
                <button
                  type="button"
                  onClick={() => onChange(variables.filter((_, i) => i !== index))}
                  aria-label={`Remove variable ${number}`}
                  className="btn btn-secondary btn-sm"
                >
                  ✕
                </button>
              </div>
              {keyError && <p className="mt-1 text-xs text-danger">Error: {keyError}</p>}
              {valueError && <p className="mt-1 text-xs text-danger">Error: {valueError}</p>}
            </li>
          );
        })}
      </ul>

      <button
        type="button"
        onClick={() => onChange([...variables, { key: '', value: '', isSecret: false }])}
        disabled={variables.length >= MAX_VARIABLES}
        className="btn btn-secondary btn-sm mt-3"
      >
        Add variable
      </button>
      {errors['variables'] && <p className="mt-1 text-sm text-danger">{errors['variables']}</p>}
    </div>
  );
}
