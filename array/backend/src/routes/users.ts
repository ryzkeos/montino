import { Router } from 'express';
import { z } from 'zod';
import { all_rows, get_row, run_sql } from '../db/connection.js';
import { require_auth, require_role } from '../middleware/auth.js';
import { AppError } from '../shared/app_error.js';
import { async_handler } from '../shared/async_handler.js';
import { optional_email, parse_id, parse_input } from '../shared/validate.js';
import { log_activity } from '../services/activity_log.js';
import { hash_password } from '../services/password.js';
import { delete_user_sessions } from '../services/session_service.js';
import { USER_COLUMNS, ensure_email_free, to_public_user } from '../services/user_mapper.js';
import type { UserRow } from '../types/index.js';

export const users_router = Router();
users_router.use(require_auth);

users_router.get(
  '/attendants',
  async_handler((_req, res) => {
    const rows = all_rows<UserRow>(`SELECT ${USER_COLUMNS} FROM users ORDER BY full_name`);
    res.json({ items: rows.map((row) => ({ id: row.id, full_name: row.full_name })) });
  }),
);

users_router.use(require_role('admin'));

const username_rule = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, 'Use At Least 3 Characters')
  .max(32, 'Use 32 Characters Or Fewer')
  .regex(/^[a-z0-9_.]+$/, 'Use Letters, Numbers, Dot Or Underscore');

const create_schema = z.object({
  full_name: z.string().trim().min(2, 'Enter The Full Name').max(80),
  username: username_rule,
  email: optional_email,
  password: z.string().min(8, 'Use At Least 8 Characters').max(200),
  role: z.enum(['admin', 'attendant'], { message: 'Choose A Role' }),
});

const update_schema = z.object({
  full_name: z.string().trim().min(2, 'Enter The Full Name').max(80),
  email: optional_email,
  role: z.enum(['admin', 'attendant'], { message: 'Choose A Role' }),
  is_active: z.boolean(),
});

const reset_schema = z.object({ new_password: z.string().min(8, 'Use At Least 8 Characters').max(200) });

function active_admin_count(excluding_id: number): number {
  return get_row<{ count: number }>("SELECT COUNT(*) AS count FROM users WHERE role = 'admin' AND is_active = 1 AND id <> ?", excluding_id)?.count ?? 0;
}

users_router.get(
  '/',
  async_handler((_req, res) => {
    const rows = all_rows<UserRow>(`SELECT ${USER_COLUMNS} FROM users ORDER BY is_active DESC, role, full_name`);
    res.json({ items: rows.map(to_public_user) });
  }),
);

users_router.post(
  '/',
  async_handler((req, res) => {
    const input = parse_input(create_schema, req.body);
    if (get_row('SELECT id FROM users WHERE username = ?', input.username)) {
      throw new AppError(409, 'This Username Is Taken', 'validation_failed', { username: 'This Username Is Taken' });
    }
    ensure_email_free(input.email, 0);
    const now = new Date().toISOString();
    const created = run_sql(
      'INSERT INTO users (full_name, username, email, password_hash, role, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
      input.full_name, input.username, input.email === '' ? null : input.email, hash_password(input.password), input.role, now, now,
    );
    log_activity(req.user!.id, 'user_created', 'user', created.id, `${input.username} ${input.role}`);
    const row = get_row<UserRow>(`SELECT ${USER_COLUMNS} FROM users WHERE id = ?`, created.id) as UserRow;
    res.status(201).json({ user: to_public_user(row) });
  }),
);

users_router.patch(
  '/:id',
  async_handler((req, res) => {
    const id = parse_id(req.params.id);
    const input = parse_input(update_schema, req.body);
    const existing = get_row<UserRow>(`SELECT ${USER_COLUMNS} FROM users WHERE id = ?`, id);
    if (!existing) throw new AppError(404, 'User Not Found', 'not_found');
    const loses_admin = existing.role === 'admin' && (input.role !== 'admin' || !input.is_active);
    if (loses_admin && active_admin_count(id) === 0) {
      throw new AppError(400, 'At Least One Active Admin Is Required', 'last_admin');
    }
    if (id === req.user!.id && !input.is_active) {
      throw new AppError(400, 'You Cannot Deactivate Your Own Account', 'self_deactivate');
    }
    ensure_email_free(input.email, id);
    run_sql('UPDATE users SET full_name = ?, email = ?, role = ?, is_active = ?, updated_at = ? WHERE id = ?', input.full_name, input.email === '' ? null : input.email, input.role, input.is_active ? 1 : 0, new Date().toISOString(), id);
    if (!input.is_active) delete_user_sessions(id);
    log_activity(req.user!.id, 'user_updated', 'user', id, `${existing.username} ${input.role} ${input.is_active ? 'active' : 'inactive'}`);
    const row = get_row<UserRow>(`SELECT ${USER_COLUMNS} FROM users WHERE id = ?`, id) as UserRow;
    res.json({ user: to_public_user(row) });
  }),
);

users_router.post(
  '/:id/reset_password',
  async_handler((req, res) => {
    const id = parse_id(req.params.id);
    const input = parse_input(reset_schema, req.body);
    const existing = get_row<UserRow>(`SELECT ${USER_COLUMNS} FROM users WHERE id = ?`, id);
    if (!existing) throw new AppError(404, 'User Not Found', 'not_found');
    run_sql('UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?', hash_password(input.new_password), new Date().toISOString(), id);
    delete_user_sessions(id);
    log_activity(req.user!.id, 'password_reset', 'user', id, existing.username);
    res.json({ ok: true });
  }),
);
