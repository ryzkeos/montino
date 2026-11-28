import { useEffect, useRef, useState, type ChangeEvent, type DragEvent, type FormEvent } from 'react';
import { Avatar } from '../components/common/avatar';
import { Banner } from '../components/common/banner';
import { Button } from '../components/common/button';
import { Icon } from '../components/common/icon';
import { IconButton } from '../components/common/icon_button';
import { PageHead } from '../components/common/page_head';
import { Row } from '../components/common/row';
import { Tag } from '../components/common/tag';
import { TextField } from '../components/common/text_field';
import { DetailItem } from '../components/parking/detail_item';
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
  const info = use_form_state({ full_name: user?.full_name ?? '', username: user?.username ?? '', email: user?.email ?? '' });
  const password = use_form_state(EMPTY_PASSWORD_FORM);
  const [info_busy, set_info_busy] = useState(false);
  const [info_failure, set_info_failure] = useState<string | null>(null);
  const [password_busy, set_password_busy] = useState(false);
  const [password_failure, set_password_failure] = useState<string | null>(null);
  const [pending_photo, set_pending_photo] = useState<string | null>(null);
  const [photo_busy, set_photo_busy] = useState(false);
  const [photo_failure, set_photo_failure] = useState<string | null>(null);
  const [dragging, set_dragging] = useState(false);
  const { reset: reset_info } = info;

  useEffect(() => {
    if (user) reset_info({ full_name: user.full_name, username: user.username, email: user.email });
  }, [user, reset_info]);

  if (!user) return null;

  const dirty =
    info.values.full_name.trim() !== user.full_name ||
    info.values.username.trim().toLowerCase() !== user.username ||
    info.values.email.trim().toLowerCase() !== user.email;

  const save_info = async (event: FormEvent) => {
    event.preventDefault();
    if (info_busy || !dirty) return;
    const errors: Record<string, string> = {};
    if (info.values.full_name.trim().length < 2) errors.full_name = 'Enter Your Full Name';
    if (info.values.username.trim().length < 3) errors.username = 'Use At Least 3 Characters';
    info.set_errors(errors);
    set_info_failure(null);
    if (Object.keys(errors).length > 0) return;
    set_info_busy(true);
    try {
      const result = await auth_api.update_profile({
        full_name: info.values.full_name.trim(),
        username: info.values.username.trim(),
        email: info.values.email.trim(),
      });
      update_user(result.user);
      toast.success('Profile Saved');
    } catch (error) {
      const message = info.apply_error(error);
      if (message) set_info_failure(message);
    } finally {
      set_info_busy(false);
    }
  };

  const discard_info = () => {
    reset_info({ full_name: user.full_name, username: user.username, email: user.email });
    set_info_failure(null);
  };

  const take_file = async (file: File | undefined) => {
    if (!file) return;
    set_photo_failure(null);
    try {
      set_pending_photo(await process_avatar(file));
    } catch (error) {
      set_photo_failure(error instanceof UserError ? error.message : 'This Image Cannot Be Read');
    }
  };

  const choose_photo = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    await take_file(file);
  };

  const drop_photo = async (event: DragEvent<HTMLButtonElement>) => {
    event.preventDefault();
    set_dragging(false);
    await take_file(event.dataTransfer.files?.[0]);
  };

  const save_photo = async () => {
    if (!pending_photo) return;
    set_photo_busy(true);
    set_photo_failure(null);
    try {
      update_user((await auth_api.upload_avatar(pending_photo)).user);
      set_pending_photo(null);
      toast.success('Photo Updated');
    } catch (error) {
      set_photo_failure(error instanceof ApiError ? error.fields.image ?? error.message : 'Something Went Wrong. Try Again');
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
      <PageHead title="Profile" subtitle="Manage Your Account And Photo" />
      <div className="profile_layout">
        <aside className="card profile_identity" aria-label={format_text('Profile Photo')}>
          <div className="profile_banner" />
          <div className="profile_identity_body">
            <div className="profile_avatar_wrap">
              <Avatar name={user.full_name} src={pending_photo ?? user.avatar_url} size="xl" />
              <IconButton className="profile_avatar_edit" icon="edit" label="Choose Photo" bordered disabled={photo_busy} onClick={() => file_ref.current?.click()} />
            </div>
            <div className="profile_identity_name">
              <h2>{user.full_name}</h2>
              <p className="profile_identity_handle">{`@${user.username}`}</p>
              <Tag tone={user.role === 'admin' ? 'info' : 'neutral'}>{user.role === 'admin' ? 'Admin' : 'Attendant'}</Tag>
            </div>
            {photo_failure ? <Banner tone="error">{photo_failure}</Banner> : null}
            <input ref={file_ref} type="file" accept="image/jpeg,image/png,image/webp" onChange={choose_photo} tabIndex={-1} aria-hidden="true" />
            <button
              type="button"
              className="dropzone"
              data-active={dragging}
              disabled={photo_busy}
              onClick={() => file_ref.current?.click()}
              onDragEnter={(event) => { event.preventDefault(); set_dragging(true); }}
              onDragOver={(event) => { event.preventDefault(); set_dragging(true); }}
              onDragLeave={() => set_dragging(false)}
              onDrop={drop_photo}
            >
              <Icon name="upload" size={24} />
              <span className="dropzone_title">{format_text(pending_photo ? 'Choose A Different Photo' : 'Drop A Photo Here Or Browse')}</span>
              <span className="dropzone_hint">{format_text('JPG, PNG Or WebP Up To 5 MB. It Is Cropped To A Square.')}</span>
            </button>
            {pending_photo ? (
              <>
                <p className="profile_pending">{format_text('This Photo Is Not Saved Yet')}</p>
                <Row justify="between" fill>
                  <Button onClick={() => set_pending_photo(null)} disabled={photo_busy}>Discard</Button>
                  <Button variant="primary" icon="check" loading={photo_busy} onClick={save_photo}>Save Photo</Button>
                </Row>
              </>
            ) : user.avatar_url ? (
              <Row justify="between" fill>
                <Button variant="danger" icon="close" loading={photo_busy} onClick={remove_photo}>Remove Photo</Button>
              </Row>
            ) : null}
            <dl className="detail_list">
              <DetailItem label="Last Log In">{format_datetime(user.last_login_at)}</DetailItem>
              <DetailItem label="Member Since">{format_datetime(user.created_at)}</DetailItem>
            </dl>
          </div>
        </aside>

        <div className="card_stack">
          <form className="card" onSubmit={save_info} noValidate>
            <h2 className="card_title">{format_text('Personal Information')}</h2>
            {info_failure ? <Banner tone="error">{info_failure}</Banner> : null}
            {info_failure ? <div style={{ height: 'var(--space_3)' }} /> : null}
            <div className="form_grid">
              <TextField label="Full Name" value={info.values.full_name} error={info.errors.full_name} maxLength={80} autoComplete="name" onChange={(value) => info.set_value('full_name', value)} />
              <TextField label="Username" value={info.values.username} error={info.errors.username} maxLength={32} autoComplete="username" onChange={(value) => info.set_value('username', value.toLowerCase())} />
              <TextField label="Email" type="email" value={info.values.email} error={info.errors.email} maxLength={120} autoComplete="email" onChange={(value) => info.set_value('email', value)} />
              <TextField label="Role" value={user.role === 'admin' ? 'Admin' : 'Attendant'} disabled onChange={() => undefined} />
            </div>
            <Row justify="between" className="form_actions">
              <Button disabled={!dirty || info_busy} disabled_reason="No Changes To Discard" onClick={discard_info}>Discard</Button>
              <Button type="submit" variant="primary" icon="check" short_label="Save" loading={info_busy} disabled={!dirty} disabled_reason="No Changes To Save">Save Changes</Button>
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
      </div>
    </>
  );
}
