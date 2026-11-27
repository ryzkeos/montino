import type { PublicUser, UserRow } from '../types/index.js';

export function to_public_user(row: UserRow): PublicUser {
  return {
    id: row.id,
    full_name: row.full_name,
    username: row.username,
    role: row.role,
    is_active: row.is_active === 1,
    last_login_at: row.last_login_at,
    created_at: row.created_at,
  };
}
