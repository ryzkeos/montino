import { Outlet } from 'react-router-dom';
import './auth_layout.css';

export function AuthLayout() {
  return (
    <main className="auth_layout" id="main_content">
      <Outlet />
    </main>
  );
}
