import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Banner } from '../components/common/banner';
import { Button } from '../components/common/button';
import { Avatar } from '../components/common/avatar';
import { PageHead } from '../components/common/page_head';
import { Row } from '../components/common/row';
import { Tag } from '../components/common/tag';
import { TextField } from '../components/common/text_field';
import { auth_api } from '../services/api';
import { ApiError } from '../services/api_client';
import { use_form_state } from '../shared/hooks/use_form_state';
import { format_text } from '../shared/utils/format_text';
import { format_datetime } from '../shared/utils/formatters';
import { UserError, process_avatar } from '../shared/utils/process_image';
import { use_auth } from '../state/auth_context';
import { use_ui } from '../state/ui_context';

const EMPTY_PASSWORD_FORM = { current_password: '', new_password: '', confirm_password: '' };

export function ProfilePage() {
  const { user, update_user } = use_auth();
  const { toast } = use_ui();
  const file_ref = useRef<HTMLInputElement>(null);
  const info = use_form_state({ full_name: user?.full_name ?? '', email: user?.email ?? '' });
  const password = use_form_state(EMPTY_PASSWORD_FORM);
  const [info_busy, set_info_busy] = useState(false);
  const [info_failure, set_info_failure] = useState<string | null>(null);
  const [password_busy, set_password_busy] = useState(false);
  const [password_failure, set_password_failure] = useState<string | null>(null);
  const [photo_busy, set_photo_busy] = useState(false);
  const [photo_failure, set_photo_failure] = useState<string | null>(null);

  if (!user) return null;

  const save_info = async (event: FormEvent) => {
    event.preventDefault();
    if (info_busy) return;
    const errors: Record<string, string> = {};
    if (info.values.full_name.trim().length < 2) errors.full_name = 'Enter Your Full Name';
    info.set_errors(errors);
    set_info_failure(null);
    if (Object.keys(errors).length > 0) return;
    set_info_busy(true);
    try {
      const result = await auth_api.update_profile({ full_name: info.values.full_name.trim(), email: info.values.email.trim() });
      update_user(result.user);
      toast.success('Profile Saved');
    } catch (error) {
      const message = info.apply_error(error);
      if (message) set_info_failure(message);
    } finally {
      set_info_busy(false);
    }
  };

  const choose_photo = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    set_photo_busy(true);
    set_photo_failure(null);
    try {
      const image = await process_avatar(file);
      const result = await auth_api.upload_avatar(image);
      update_user(result.user);
      toast.success('Photo Updated');
    } catch (error) {
      if (error instanceof UserError) set_photo_failure(error.message);
      else if (error instanceof ApiError) set_photo_failure(error.fields.image ?? error.message);
      else set_photo_failure('Something Went Wrong. Try Again');
    } finally {
      set_photo_busy(false);
    }
  };

  const remove_photo = async () => {
    set_photo_busy(true);
    set_photo_failure(null);
    try {
      update_user((await auth_api.remove_avatar()).user);
      toast.success('Photo Removed');
    } catch (error) {
      set_photo_failure(error instanceof ApiError ? error.message : 'Something Went Wrong. Try Again');
    } finally {
      set_photo_busy(false);
    }
  };

  const save_password = async (event: FormEvent) => {
    event.preventDefault();
    if (password_busy) return;
    const errors: Record<string, string> = {};
    if (password.values.current_password === '') errors.current_password = 'Enter Your Current Password';
    if (password.values.new_password.length < 8) errors.new_password = 'Use At Least 8 Characters';
    if (password.values.confirm_password !== password.values.new_password) errors.confirm_password = 'Passwords Do Not Match';
    password.set_errors(errors);
    set_password_failure(null);
    if (Object.keys(errors).length > 0) return;
    set_password_busy(true);
    try {
      await auth_api.change_password(password.values.current_password, password.values.new_password);
      toast.success('Password Changed');
      password.reset(EMPTY_PASSWORD_FORM);
    } catch (error) {
      const message = password.apply_error(error);
      if (message) set_password_failure(message);
    } finally {
      set_password_busy(false);
    }
  };

  return (
    <>
      <PageHead title="Profile" subtitle="Your Account Details" />
      <div className="card_stack">
        <section className="card profile_photo_card">
          <Avatar name={user.full_name} src={user.avatar_url} size="lg" />
          <div className="profile_photo_body">
            <div className="profile_photo_text">
              <h2>{user.full_name}</h2>
              <p className="profile_photo_meta">
                <Tag tone={user.role === 'admin' ? 'info' : 'neutral'}>{user.role === 'admin' ? 'Admin' : 'Attendant'}</Tag>
                <span>{`${format_text('Last Log In')}: ${format_datetime(user.last_login_at)}`}</span>
              </p>
            </div>
            {photo_failure ? <Banner tone="error">{photo_failure}</Banner> : null}
            <input ref={file_ref} type="file" accept="image/jpeg,image/png,image/webp" onChange={choose_photo} tabIndex={-1} aria-hidden="true" />
            <Row justify="between" className="profile_photo_actions">
              <Button icon="plus" loading={photo_busy} onClick={() => file_ref.current?.click()}>Upload Photo</Button>
              <Button variant="danger" icon="close" disabled={photo_busy || !user.avatar_url} disabled_reason="No Photo To Remove" onClick={remove_photo}>Remove Photo</Button>
            </Row>
          </div>
        </section>

        <form className="card" onSubmit={save_info} noValidate>
          <h2 className="card_title">{format_text('Personal Information')}</h2>
          {info_failure ? <Banner tone="error">{info_failure}</Banner> : null}
          {info_failure ? <div style={{ height: 'var(--space_3)' }} /> : null}
          <div className="form_grid">
            <TextField label="Full Name" value={info.values.full_name} error={info.errors.full_name} maxLength={80} autoComplete="name" onChange={(value) => info.set_value('full_name', value)} />
            <TextField label="Email" type="email" value={info.values.email} error={info.errors.email} maxLength={120} autoComplete="email" onChange={(value) => info.set_value('email', value)} />
            <TextField label="Username" value={user.username} disabled onChange={() => undefined} />
          </div>
          <Row justify="between" className="form_actions">
            <Button type="submit" variant="primary" icon="check" loading={info_busy}>Save Changes</Button>
          </Row>
        </form>

        <form className="card" onSubmit={save_password} noValidate>
          <h2 className="card_title">{format_text('Change Password')}</h2>
          {password_failure ? <Banner tone="error">{password_failure}</Banner> : null}
          {password_failure ? <div style={{ height: 'var(--space_3)' }} /> : null}
          <div className="form_grid">
            <TextField label="Current Password" type="password" value={password.values.current_password} error={password.errors.current_password} autoComplete="current-password" onChange={(value) => password.set_value('current_password', value)} />
            <TextField label="New Password" type="password" value={password.values.new_password} error={password.errors.new_password} autoComplete="new-password" onChange={(value) => password.set_value('new_password', value)} />
            <TextField label="Confirm Password" type="password" value={password.values.confirm_password} error={password.errors.confirm_password} autoComplete="new-password" onChange={(value) => password.set_value('confirm_password', value)} />
          </div>
          <Row justify="between" className="form_actions">
            <Button type="submit" variant="primary" icon="lock" loading={password_busy}>Update Password</Button>
          </Row>
        </form>
      </div>
    </>
  );
}
