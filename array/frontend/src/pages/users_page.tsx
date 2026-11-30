import { useEffect, useState, type FormEvent } from 'react';
import { Banner } from '../components/common/banner';
import { Button } from '../components/common/button';
import { CheckField } from '../components/common/check_field';
import { DataTable, type Column } from '../components/common/data_table';
import { DataState } from '../components/common/data_state';
import { IconButton } from '../components/common/icon_button';
import { Modal } from '../components/common/modal';
import { PageHead } from '../components/common/page_head';
import { Row } from '../components/common/row';
import { SelectField } from '../components/common/select_field';
import { TableSkeleton } from '../components/common/skeleton';
import { Tag } from '../components/common/tag';
import { TextField } from '../components/common/text_field';
import { users_api } from '../services/api';
import { use_async_data } from '../shared/hooks/use_async_data';
import { use_form_state } from '../shared/hooks/use_form_state';
import { format_text } from '../shared/utils/format_text';
import { format_datetime, text_or_missing } from '../shared/utils/formatters';
import { use_auth } from '../state/auth_context';
import { use_ui } from '../state/ui_context';
import type { User } from '../types/api';

const ROLE_OPTIONS = [
  { value: 'attendant', label: 'Attendant' },
  { value: 'admin', label: 'Admin' },
];

const EMPTY_FORM = { full_name: '', username: '', email: '', password: '', role: 'attendant', is_active: true };

type Mode = { kind: 'create' } | { kind: 'edit'; user: User } | { kind: 'reset'; user: User } | null;

export function UsersPage() {
  const { user: me } = use_auth();
  const { toast } = use_ui();
  const state = use_async_data((signal) => users_api.list(signal), []);
  const [mode, set_mode] = useState<Mode>(null);
  const form = use_form_state(EMPTY_FORM);
  const [busy, set_busy] = useState(false);
  const [failure, set_failure] = useState<string | null>(null);
  const { reset } = form;

  useEffect(() => {
    set_failure(null);
    if (mode?.kind === 'edit') reset({ ...EMPTY_FORM, full_name: mode.user.full_name, username: mode.user.username, email: mode.user.email, role: mode.user.role, is_active: mode.user.is_active });
    else reset(EMPTY_FORM);
  }, [mode, reset]);

  const close = () => set_mode(null);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy || !mode) return;
    const errors: Record<string, string> = {};
    if (mode.kind !== 'reset' && form.values.full_name.trim().length < 2) errors.full_name = 'Enter The Full Name';
    if (mode.kind === 'create' && form.values.username.trim().length < 3) errors.username = 'Use At Least 3 Characters';
    if ((mode.kind === 'create' || mode.kind === 'reset') && form.values.password.length < 8) errors.password = 'Use At Least 8 Characters';
    form.set_errors(errors);
    set_failure(null);
    if (Object.keys(errors).length > 0) return;
    set_busy(true);
    try {
      if (mode.kind === 'create') {
        await users_api.create({ full_name: form.values.full_name.trim(), username: form.values.username.trim(), email: form.values.email.trim(), password: form.values.password, role: form.values.role });
        toast.success('User Created');
      } else if (mode.kind === 'edit') {
        await users_api.update(mode.user.id, { full_name: form.values.full_name.trim(), email: form.values.email.trim(), role: form.values.role, is_active: form.values.is_active });
        toast.success('User Updated');
      } else {
        await users_api.reset_password(mode.user.id, form.values.password);
        toast.success('Password Reset');
      }
      close();
      state.reload();
    } catch (error) {
      const message = form.apply_error(error);
      if (message) set_failure(message);
    } finally {
      set_busy(false);
    }
  };

  const columns: Column<User>[] = [
    { key: 'full_name', header: 'Name', render: (row) => row.full_name },
    { key: 'username', header: 'Username', render: (row) => row.username, mono: true },
    { key: 'email', header: 'Email', render: (row) => text_or_missing(row.email), align: 'left' },
    { key: 'role', header: 'Role', render: (row) => <Tag tone={row.role === 'admin' ? 'info' : 'neutral'}>{row.role === 'admin' ? 'Admin' : 'Attendant'}</Tag>, tooltip: (row) => format_text(row.role) },
    { key: 'status', header: 'Status', render: (row) => <Tag tone={row.is_active ? 'success' : 'error'}>{row.is_active ? 'Active' : 'Inactive'}</Tag>, tooltip: (row) => (row.is_active ? 'Active' : 'Inactive') },
    { key: 'last_login', header: 'Last Log In', render: (row) => format_datetime(row.last_login_at) },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <Row justify="center">
          <IconButton inline icon="edit" label={`Edit ${row.full_name}`} onClick={() => set_mode({ kind: 'edit', user: row })} />
          <IconButton inline icon="key" label={`Reset Password For ${row.full_name}`} onClick={() => set_mode({ kind: 'reset', user: row })} />
        </Row>
      ),
    },
  ];

  const title = mode?.kind === 'create' ? 'Add User' : mode?.kind === 'edit' ? 'Edit User' : 'Reset Password';

  return (
    <>
      <PageHead title="Users" subtitle="Admins And Attendants" actions={<Button variant="primary" icon="plus" short_label="Add" onClick={() => set_mode({ kind: 'create' })}>Add User</Button>} />
      <DataState state={state} skeleton={<TableSkeleton />} is_empty={(data) => data.items.length === 0} empty_title="No Users Yet" empty_icon="users">
        {(data) => <DataTable label="Users" columns={columns} rows={data.items} row_key={(row) => row.id} min_width="58rem" />}
      </DataState>
      <Modal
        open={mode !== null}
        title={title}
        onClose={close}
        footer={
          <>
            <Button onClick={close}>Cancel</Button>
            <Button type="submit" form="user_form" variant="primary" loading={busy}>Save</Button>
          </>
        }
      >
        <form id="user_form" onSubmit={submit} noValidate>
          {failure ? <Banner tone="error">{failure}</Banner> : null}
          {failure ? <div style={{ height: 'var(--space_3)' }} /> : null}
          {mode?.kind === 'reset' ? (
            <>
              <p style={{ marginBottom: 'var(--space_4)' }}>{mode.user.full_name}</p>
              <TextField label="New Password" type="password" value={form.values.password} error={form.errors.password} autoComplete="new-password" onChange={(value) => form.set_value('password', value)} />
            </>
          ) : (
            <>
              <TextField label="Full Name" value={form.values.full_name} error={form.errors.full_name} maxLength={80} onChange={(value) => form.set_value('full_name', value)} />
              <TextField label="Username" value={form.values.username} error={form.errors.username} maxLength={32} autoComplete="off" disabled={mode?.kind === 'edit'} onChange={(value) => form.set_value('username', value.toLowerCase())} />
              <TextField label="Email (Optional)" value={form.values.email} error={form.errors.email} maxLength={120} autoComplete="off" onChange={(value) => form.set_value('email', value)} />
              {mode?.kind === 'create' ? (
                <TextField label="Password" type="password" value={form.values.password} error={form.errors.password} autoComplete="new-password" onChange={(value) => form.set_value('password', value)} />
              ) : null}
              <SelectField label="Role" value={form.values.role} error={form.errors.role} options={ROLE_OPTIONS.map((o) => ({ ...o, label: format_text(o.label) }))} onChange={(value) => form.set_value('role', value)} />
              {mode?.kind === 'edit' ? (
                <CheckField label="Account Is Active" checked={form.values.is_active} disabled={mode.user.id === me?.id} onChange={(checked) => form.set_value('is_active', checked)} />
              ) : null}
            </>
          )}
        </form>
      </Modal>
    </>
  );
}
