import { useState, type FormEvent } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Banner } from '../components/common/banner';
import { Button } from '../components/common/button';
import { Icon } from '../components/common/icon';
import { Row } from '../components/common/row';
import { TextField } from '../components/common/text_field';
import { APP_NAME } from '../config/app_config';
import { ApiError } from '../services/api_client';
import { use_auth } from '../state/auth_context';
import { format_text } from '../shared/utils/format_text';

export function LoginPage() {
  const { user, ready, login } = use_auth();
  const location = useLocation();
  const [username, set_username] = useState('');
  const [password, set_password] = useState('');
  const [errors, set_errors] = useState<Record<string, string>>({});
  const [failure, set_failure] = useState<string | null>(null);
  const [busy, set_busy] = useState(false);

  if (ready && user) {
    const target = (location.state as { from?: string } | null)?.from ?? '/';
    return <Navigate to={target} replace />;
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    const next_errors: Record<string, string> = {};
    if (username.trim() === '') next_errors.username = 'Enter Your Username Or Email';
    if (password === '') next_errors.password = 'Enter Your Password';
    set_errors(next_errors);
    set_failure(null);
    if (Object.keys(next_errors).length > 0) return;
    set_busy(true);
    try {
      await login(username.trim(), password);
    } catch (error) {
      if (error instanceof ApiError && Object.keys(error.fields).length > 0) set_errors(error.fields);
      else set_failure(error instanceof ApiError ? error.message : 'Something Went Wrong. Try Again');
    } finally {
      set_busy(false);
    }
  };

  return (
    <main className="login_page">
      <form className="card login_card" onSubmit={submit} noValidate>
        <span className="login_logo"><Icon name="parking" size={30} /></span>
        <h1>{APP_NAME}</h1>
        <p className="login_subtitle">{format_text('Log In To Manage Parking')}</p>
        {failure ? <Banner tone="error">{failure}</Banner> : null}
        <div style={{ height: 'var(--space_3)' }} />
        <TextField label="Username Or Email" value={username} onChange={set_username} error={errors.username} autoComplete="username" autoFocus />
        <TextField label="Password" type="password" value={password} onChange={set_password} error={errors.password} autoComplete="current-password" />
        <Row justify="between" className="form_actions">
          <Button type="submit" variant="primary" loading={busy}>Log In</Button>
        </Row>
      </form>
    </main>
  );
}
