import { Link } from 'react-router-dom';
import type { ActiveEnvironment } from '../hooks/useEnvironments';

/** Shows which environment is active and lets the user switch. "No environment" is a valid choice. */
export function EnvironmentSelector({ active }: { active: ActiveEnvironment }) {
  return (
    <div>
      <label htmlFor="req-env" className="field-label">
        Environment
      </label>
      <select
        id="req-env"
        value={active.id ?? ''}
        disabled={active.listLoading}
        onChange={(e) => active.choose(e.target.value === '' ? null : e.target.value)}
        className="input mt-1 w-auto"
      >
        <option value="">No environment</option>
        {active.summaries.map((environment) => (
          <option key={environment.id} value={environment.id}>
            {environment.name}
          </option>
        ))}
      </select>
      <Link to="/environments" className="link ml-2 text-xs">
        Manage
      </Link>
    </div>
  );
}
