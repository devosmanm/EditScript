import { Route, Routes } from 'react-router-dom';
import { AuthForm, RedirectIfSignedIn, RequireAuth } from '../features/auth';
import { EditRequestPage, NewRequestPage } from '../features/requests';
import { AppShell } from './AppShell';
import { DashboardPage } from './DashboardPage';
import { NotFoundPage } from './NotFoundPage';

export function App() {
  return (
    <Routes>
      <Route element={<RedirectIfSignedIn />}>
        <Route path="/login" element={<AuthForm mode="login" />} />
        <Route path="/register" element={<AuthForm mode="register" />} />
      </Route>

      <Route element={<RequireAuth />}>
        <Route element={<AppShell />}>
          <Route index element={<DashboardPage />} />
          <Route path="requests/new" element={<NewRequestPage />} />
          <Route path="requests/:requestId" element={<EditRequestPage />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
