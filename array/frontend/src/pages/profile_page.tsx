import { useState, type FormEvent } from 'react';
import { Banner } from '../components/common/banner';
import { Button } from '../components/common/button';
import { PageHead } from '../components/common/page_head';
import { Tag } from '../components/common/tag';
import { TextField } from '../components/common/text_field';
import { DetailItem } from '../components/parking/detail_item';
import { auth_api } from '../services/api';
import { use_form_state } from '../shared/hooks/use_form_state';
import { format_text } from '../shared/utils/format_text';
import { format_datetime } from '../shared/utils/formatters';
import { use_auth } from '../state/auth_context';
import { use_ui } from '../state/ui_context';

const EMPTY_FORM = { current_password: '', new_password: '', confirm_password: '' };

export function ProfilePage() {
  const { user } = use_auth();
  const { toast } = use_ui();
  const form = use_form_state(EMPTY_FORM);
  const [busy, set_busy] = useState(false);
  const [failure, set_failure] = useState<string | null>(null);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    const errors: Record<string, string> = {};
    if (form.values.current_password === '') errors.current_password = 'Enter Your Current Password';
    if (form.values.new_password.length < 8) errors.new_password = 'Use At Least 8 Characters';
    if (form.values.confirm_password !== form.values.new_password) errors.confirm_password = 'Passwords Do Not Match';
    form.set_errors(errors);
    set_failure(null);
    if (Object.keys(errors).length > 0) return;
    set_busy(true);
    try {
      await auth_api.change_password(form.values.current_password, form.values.new_password);
      toast.success('Password Changed');
      form.reset(EMPTY_FORM);
    } catch (error) {
      const message = form.apply_error(error);
      if (message) set_failure(message);
    } finally {
      set_busy(false);
    }
  };

  if (!user) return null;
  return (
    <>
      <PageHead title="Profile" subtitle={user.full_name} />
      <div className="split_layout">
        <section className="card">
          <dl className="detail_list">
            <DetailItem label="Full Name">{user.full_name}</DetailItem>
            <DetailItem label="Username" mono>{user.username}</DetailItem>
            <DetailItem label="Role"><Tag tone={user.role === 'admin' ? 'info' : 'neutral'}>{user.role === 'admin' ? 'Admin' : 'Attendant'}</Tag></DetailItem>
            <DetailItem label="Last Log In">{format_datetime(user.last_login_at)}</DetailItem>
          </dl>
        </section>
        <form className="card" onSubmit={submit} noValidate>
          <h2 style={{ marginBottom: 'var(--space_4)' }}>{format_text('Change Password')}</h2>
          {failure ? <Banner tone="error">{failure}</Banner> : null}
          {failure ? <div style={{ height: 'var(--space_3)' }} /> : null}
          <TextField label="Current Password" type="password" value={form.values.current_password} error={form.errors.current_password} autoComplete="current-password" onChange={(value) => form.set_value('current_password', value)} />
          <TextField label="New Password" type="password" value={form.values.new_password} error={form.errors.new_password} autoComplete="new-password" onChange={(value) => form.set_value('new_password', value)} />
          <TextField label="Confirm Password" type="password" value={form.values.confirm_password} error={form.errors.confirm_password} autoComplete="new-password" onChange={(value) => form.set_value('confirm_password', value)} />
          <div className="form_actions">
            <Button type="submit" variant="primary" loading={busy}>Update Password</Button>
          </div>
        </form>
      </div>
    </>
  );
}
