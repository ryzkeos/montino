import { Navigate, Route, Routes } from "react-router-dom";
import { Skeleton } from "./components/common/Skeleton";
import { AppLayout } from "./layouts/AppLayout";
import { FilmPage } from "./pages/FilmPage";
import { FilmsPage } from "./pages/FilmsPage";
import { LoginPage } from "./pages/LoginPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { ProfilePage } from "./pages/ProfilePage";
import { SignupPage } from "./pages/SignupPage";
import { UsersPage } from "./pages/UsersPage";
import { use_auth } from "./state/auth_context";

const Splash = () => (
  <div className="splash"><Skeleton lines={3} height="1.5rem" /></div>
);

const Protected = ({ admin = false, children }: { admin?: boolean; children: React.ReactNode }) => {
  const { user, loading, is_admin } = use_auth();
  if (loading) return <Splash />;
  if (!user) return <Navigate to="/login" replace />;
  if (admin && !is_admin) return <Navigate to="/" replace />;
  return <>{children}</>;
};

const GuestOnly = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = use_auth();
  if (loading) return <Splash />;
  if (user) return <Navigate to="/" replace />;
  return <>{children}</>;
};

export const App = () => (
  <Routes>
    <Route path="/login" element={<GuestOnly><LoginPage /></GuestOnly>} />
    <Route path="/signup" element={<GuestOnly><SignupPage /></GuestOnly>} />
    <Route element={<Protected><AppLayout /></Protected>}>
      <Route index element={<FilmsPage />} />
      <Route path="films/:film_id" element={<FilmPage />} />
      <Route path="profile" element={<ProfilePage />} />
      <Route path="users" element={<Protected admin><UsersPage /></Protected>} />
      <Route path="*" element={<NotFoundPage />} />
    </Route>
  </Routes>
);
