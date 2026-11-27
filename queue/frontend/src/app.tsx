import { lazy } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Icon } from './components/common/icon';
import { AppLayout } from './layouts/app_layout';
import { AuthLayout } from './layouts/auth_layout';
import { LoginPage } from './pages/login_page';
import { NotFoundPage } from './pages/not_found_page';
import { SignupPage } from './pages/signup_page';
import { use_auth } from './state/auth_context';
import './app.css';

const DashboardPage = lazy(() => import('./pages/dashboard_page').then((m) => ({ default: m.DashboardPage })));
const PeoplePage = lazy(() => import('./pages/people_page').then((m) => ({ default: m.PeoplePage })));
const MoviesPage = lazy(() => import('./pages/movies_page').then((m) => ({ default: m.MoviesPage })));
const SchedulePage = lazy(() => import('./pages/schedule_page').then((m) => ({ default: m.SchedulePage })));
const QueuePage = lazy(() => import('./pages/queue_page').then((m) => ({ default: m.QueuePage })));
const ProfilePage = lazy(() => import('./pages/profile_page').then((m) => ({ default: m.ProfilePage })));

function BootScreen() {
  return (
    <div className="boot_screen" role="status" aria-label="Loading">
      <Icon name="film" large />
    </div>
  );
}

function RequireAuth() {
  const { user, ready } = use_auth();
  const location = useLocation();
  if (!ready) return <BootScreen />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <AppLayout />;
}

function PublicOnly() {
  const { user, ready } = use_auth();
  if (!ready) return <BootScreen />;
  if (user) return <Navigate to="/" replace />;
  return <AuthLayout />;
}

export function App() {
  return (
    <Routes>
      <Route element={<PublicOnly />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
      </Route>
      <Route element={<RequireAuth />}>
        <Route index element={<DashboardPage />} />
        <Route path="/people" element={<PeoplePage />} />
        <Route path="/movies" element={<MoviesPage />} />
        <Route path="/schedule" element={<SchedulePage />} />
        <Route path="/queue" element={<QueuePage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
