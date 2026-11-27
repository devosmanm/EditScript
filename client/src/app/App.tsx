import type { RouteObject } from 'react-router-dom';
import { AuthForm, RedirectIfSignedIn, RequireAuth } from '../features/auth';
import { EnvironmentEditorPage, EnvironmentsPage } from '../features/environments';
import { HistoryPage } from '../features/history';
import { EditRequestPage, NewRequestPage } from '../features/requests';
import { AppShell } from './AppShell';
import { DashboardPage } from './DashboardPage';
import { NotFoundPage } from './NotFoundPage';

/**
 * Route table. It is plain data so the real app (browser router) and the tests (in-memory
 * router) share it. A "data router" is required for the unsaved-changes navigation prompt.
 */
export const appRoutes: RouteObject[] = [
  {
    element: <RedirectIfSignedIn />,
    children: [
      { path: '/login', element: <AuthForm mode="login" /> },
      { path: '/register', element: <AuthForm mode="register" /> },
    ],
  },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <AppShell />,
        children: [
          { index: true, element: <DashboardPage /> },
          { path: 'requests/new', element: <NewRequestPage /> },
          { path: 'requests/:requestId', element: <EditRequestPage /> },
          { path: 'history', element: <HistoryPage /> },
          { path: 'environments', element: <EnvironmentsPage /> },
          { path: 'environments/:environmentId', element: <EnvironmentEditorPage /> },
        ],
      },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
];
