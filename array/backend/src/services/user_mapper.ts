import { get_row } from '../db/connection.js';
import { AppError } from '../shared/app_error.js';
import type { PublicUser, UserRow } from '../types/index.js';

export const USER_COLUMNS =
  'id, full_name, username, email, password_hash, role, is_active, avatar_updated_at, last_login_at, created_at, updated_at';

export function to_public_user(row: UserRow): PublicUser {
  return {
    id: row.id,
    full_name: row.full_name,
    username: row.username,
    email: row.email ?? '',
    avatar_url: row.avatar_updated_at ? `/auth/avatar/${row.id}?v=${encodeURIComponent(row.avatar_updated_at)}` : null,
    role: row.role,
    is_active: row.is_active === 1,
    last_login_at: row.last_login_at,
    created_at: row.created_at,
  };
}

export function ensure_email_free(email: string, except_id: number): void {
  if (email === '') return;
  if (get_row('SELECT id FROM users WHERE LOWER(email) = ? AND id <> ?', email, except_id)) {
    throw new AppError(409, 'This Email Is Already Used', 'validation_failed', { email: 'This Email Is Already Used' });
  }
}
