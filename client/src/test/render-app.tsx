import { render } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { vi } from 'vitest';
import { appRoutes } from '../app/App';
import { AppProviders } from '../app/providers';

export type MockReply = { status?: number; body?: unknown };
export type MockHandler = MockReply | ((request: { body: unknown }) => MockReply);
export type MockRoutes = Record<string, MockHandler>;

export type RecordedCall = { method: string; path: string; body: unknown };

/**
 * Replaces fetch with an in-memory fake API. Routes are keyed "METHOD /path".
 * Anything not listed fails the test loudly instead of silently returning nothing.
 */
export function mockApi(routes: MockRoutes) {
  const calls: RecordedCall[] = [];
  // Every signed-in screen loads the sidebar tree, so give it a harmless default.
  routes = {
    'GET /api/v1/workspaces/w1/collections': { body: { data: [] } },
    // The request editor lists environments for its selector.
    'GET /api/v1/workspaces/w1/environments': { body: { data: [] } },
    ...routes,
  };
  vi.stubGlobal(
    'fetch',
    vi.fn((path: string, init?: RequestInit) => {
      const method = init?.method ?? 'GET';
      const body: unknown = init?.body ? JSON.parse(String(init.body)) : undefined;
      calls.push({ method, path, body });

      const handler = routes[`${method} ${path}`];
      if (!handler) return Promise.reject(new Error(`Unmocked request: ${method} ${path}`));
      const reply = typeof handler === 'function' ? handler({ body }) : handler;
      const status = reply.status ?? 200;
      if (status === 204) return Promise.resolve(new Response(null, { status }));
      return Promise.resolve(new Response(JSON.stringify(reply.body ?? {}), { status }));
    }),
  );
  return { calls };
}

export const apiError = (status: number, code: string, message: string, details?: unknown) => ({
  status,
  body: { error: { code, message, requestId: 'req-1', ...(details ? { details } : {}) } },
});

export const SESSION = {
  user: { id: 'u1', email: 'dev@example.test', createdAt: '2026-01-01T00:00:00.000Z' },
  workspaces: [
    { id: 'w1', name: 'Personal workspace', role: 'OWNER', createdAt: '2026-01-01T00:00:00.000Z' },
  ],
};

export function renderApp(route = '/') {
  return render(
    <AppProviders>
      <RouterProvider router={createMemoryRouter(appRoutes, { initialEntries: [route] })} />
    </AppProviders>,
  );
}
