import { Link } from 'react-router-dom';
import type { ActiveEnvironment } from '../hooks/useEnvironments';

/**
 * A side summary of the active environment for the request being edited: which environment it is
 * and whether each {{variable}} the request uses is defined. Secret values are never
 * available here (the server only sends a mask), and are marked with a lock and the word "Secret".
 */
export function EnvironmentCard({
  active,
  usedNames,
}: {
  active: ActiveEnvironment;
  /** The {{names}} the request uses. */
  usedNames: string[];
}) {
  const environment = active.current;
  const variables = new Map(environment?.variables.map((variable) => [variable.key, variable]));

  return (
    <aside aria-label="Active environment" className="card space-y-3 p-4 text-sm">
      <h2 className="text-base font-semibold">Active environment</h2>

      {active.id === null ? (
        <p className="text-fg-secondary">
          No environment selected. Variables such as <code>{'{{baseUrl}}'}</code> stay unresolved
          until you choose one.
        </p>
      ) : !environment ? (
        <p role="status" className="text-fg-secondary">
          Loading environment…
        </p>
      ) : (
        <>
          <p>
            <span className="font-medium">{environment.name}</span>
            <span className="text-fg-muted">
              {' '}
              · {environment.variables.length}{' '}
              {environment.variables.length === 1 ? 'variable' : 'variables'}
            </span>
          </p>

          {usedNames.length > 0 && (
            <div>
              <p className="field-label">Variables this request uses</p>
              <ul className="mt-1 space-y-1">
                {usedNames.map((name) => {
                  const variable = variables.get(name);
                  return (
                    <li key={name} className="flex flex-wrap items-center gap-2 text-xs">
                      <code>{`{{${name}}}`}</code>
                      {variable ? (
                        <>
                          <span className="text-success">
                            <span aria-hidden>✓ </span>Defined
                          </span>
                          {variable.isSecret && (
                            <span className="text-fg-secondary">
                              <span aria-hidden>🔒 </span>Secret
                            </span>
                          )}
                        </>
                      ) : (
                        <span className="text-warning">
                          <span aria-hidden>⚠ </span>Not defined
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </>
      )}

      <p>
        <Link to="/environments" className="link font-medium">
          Manage environments
        </Link>
      </p>
    </aside>
  );
}
