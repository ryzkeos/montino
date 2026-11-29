import { env } from '../config/env.js';
import { get_row, run_sql, with_transaction } from './connection.js';
import { create_schema } from './schema.js';
import { seed_defaults } from './seed.js';
import { hash_password } from '../services/password.js';

const DEFAULT_NAME = 'John Ruenz';
const DEFAULT_EMAIL = 'admin@local.com';
const DEFAULT_PASSWORD = 'admin777';

export interface SeededAdmin {
  created: boolean;
  full_name: string;
  username: string;
  email: string;
  password: string;
}

export function seed_admin(): SeededAdmin {
  create_schema();
  seed_defaults({ create_admin: false });

  const full_name = process.env.SEED_ADMIN_NAME?.trim() || DEFAULT_NAME;
  const email = (process.env.SEED_ADMIN_EMAIL?.trim() || DEFAULT_EMAIL).toLowerCase();
  const username = env.seed_admin_username;
  const password = env.seed_admin_password || DEFAULT_PASSWORD;
  const now = new Date().toISOString();

  const created = with_transaction(() => {
    const existing = get_row<{ id: number }>('SELECT id FROM users WHERE username = ?', username);
    const email_owner = get_row<{ id: number }>('SELECT id FROM users WHERE LOWER(email) = ? AND id <> ?', email, existing?.id ?? 0);
    if (email_owner) throw new Error(`the email ${email} already belongs to another user`);
    if (existing) {
      run_sql(
        "UPDATE users SET full_name = ?, email = ?, password_hash = ?, role = 'admin', is_active = 1, updated_at = ? WHERE id = ?",
        full_name, email, hash_password(password), now, existing.id,
      );
      run_sql('DELETE FROM sessions WHERE user_id = ?', existing.id);
      return false;
    }
    run_sql(
      "INSERT INTO users (full_name, username, email, password_hash, role, created_at, updated_at) VALUES (?, ?, ?, ?, 'admin', ?, ?)",
      full_name, username, email, hash_password(password), now, now,
    );
    return true;
  });

  return { created, full_name, username, email, password };
}
