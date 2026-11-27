import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { Skeleton } from './components/common/skeleton';
import { AppLayout } from './layouts/app_layout';
import { ActivityPage } from './pages/activity_page';
import { AreasPage } from './pages/areas_page';
import { DashboardPage } from './pages/dashboard_page';
import { EntryPage } from './pages/entry_page';
import { ExitPage } from './pages/exit_page';
import { LoginPage } from './pages/login_page';
import { NotFoundPage } from './pages/not_found_page';
import { ProfilePage } from './pages/profile_page';
import { RatesPage } from './pages/rates_page';
import { SettingsPage } from './pages/settings_page';
import { TransactionsPage } from './pages/transactions_page';
import { UsersPage } from './pages/users_page';
import { VehiclesPage } from './pages/vehicles_page';
import { use_auth } from './state/auth_context';
import type { Role } from './types/api';

function RequireAuth({ roles }: { roles?: Role[] }) {
  const { user, ready } = use_auth();
  const location = useLocation();
  if (!ready) {
    return (
      <div className="page" aria-busy="true" aria-label="Loading">
        <Skeleton height="2.5rem" width="40%" />
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return <Outlet />;
}

export function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<RequireAuth />}>
        <Route element={<AppLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="entry" element={<EntryPage />} />
          <Route path="exit" element={<ExitPage />} />
          <Route path="vehicles" element={<VehiclesPage />} />
          <Route path="transactions" element={<TransactionsPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route element={<RequireAuth roles={['admin']} />}>
            <Route path="admin/users" element={<UsersPage />} />
            <Route path="admin/rates" element={<RatesPage />} />
            <Route path="admin/areas" element={<AreasPage />} />
            <Route path="admin/settings" element={<SettingsPage />} />
            <Route path="admin/activity" element={<ActivityPage />} />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
    </Routes>
  );
}
