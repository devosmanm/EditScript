import { Navigate, Outlet } from 'react-router-dom';
import { useSession } from '../hooks/useSession';

/** Renders child routes only for a signed-in user. The server still enforces access on every call. */
export function RequireAuth() {
  const { data, isPending, isError, refetch } = useSession();

  if (isPending)
    return (
      <p role="status" className="p-8">
        Loading…
      </p>
    );

  if (isError) {
    return (
      <div role="alert" className="m-8 rounded border border-red-300 bg-red-50 p-4 text-red-800">
        <p>Could not reach the server.</p>
        <button type="button" className="mt-2 underline" onClick={() => void refetch()}>
          Retry
        </button>
      </div>
    );
  }

  return data ? <Outlet /> : <Navigate to="/login" replace />;
}

/** Keeps signed-in users away from the login and register pages. */
export function RedirectIfSignedIn() {
  const { data, isPending } = useSession();
  if (isPending)
    return (
      <p role="status" className="p-8">
        Loading…
      </p>
    );
  return data ? <Navigate to="/" replace /> : <Outlet />;
}
