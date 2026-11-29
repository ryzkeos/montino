import { Router } from 'express';
import { z } from 'zod';
import { SESSION_COOKIE_NAME, env } from '../config/env.js';
import { get_row, run_sql } from '../db/connection.js';
import { require_auth } from '../middleware/auth.js';
import { AppError } from '../shared/app_error.js';
import { async_handler } from '../shared/async_handler.js';
import { optional_email, parse_id, parse_input, username_rule } from '../shared/validate.js';
import { log_activity } from '../services/activity_log.js';
import { DUMMY_HASH, hash_password, verify_password } from '../services/password.js';
import { create_session, delete_session, delete_user_sessions } from '../services/session_service.js';
import { USER_COLUMNS, ensure_email_free, to_public_user } from '../services/user_mapper.js';
import type { UserRow } from '../types/index.js';

export const auth_router = Router();

const attempts = new Map<string, { count: number; reset_at: number }>();
const MAX_ATTEMPTS = 8;
const WINDOW_MS = 10 * 60 * 1000;

function check_rate(key: string): void {
  const now = Date.now();
  const entry = attempts.get(key);
  if (entry && entry.reset_at > now && entry.count >= MAX_ATTEMPTS) {
    throw new AppError(429, 'Too Many Log In Attempts. Try Again In A Few Minutes', 'rate_limited');
  }
}

function record_failure(key: string): void {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry || entry.reset_at <= now) attempts.set(key, { count: 1, reset_at: now + WINDOW_MS });
  else entry.count += 1;
}

const login_schema = z.object({
  username: z.string().trim().min(1, 'Enter Your Username Or Email').max(120),
  password: z.string().min(1, 'Enter Your Password').max(200),
});

auth_router.post(
  '/login',
  async_handler((req, res) => {
    const input = parse_input(login_schema, req.body);
    const username = input.username.toLowerCase();
    const key = `${req.ip}:${username}`;
    check_rate(key);
    const user = get_row<UserRow>(`SELECT ${USER_COLUMNS} FROM users WHERE username = ? OR LOWER(email) = ?`, username, username);
    const valid = verify_password(input.password, user ? user.password_hash : DUMMY_HASH);
    if (!user || !valid || !user.is_active) {
      record_failure(key);
      throw new AppError(401, 'Username Or Password Is Incorrect', 'invalid_credentials');
    }
    attempts.delete(key);
    const session = create_session(user.id);
    run_sql('UPDATE users SET last_login_at = ? WHERE id = ?', new Date().toISOString(), user.id);
    log_activity(user.id, 'login', 'user', user.id);
    res.cookie(SESSION_COOKIE_NAME, session.token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: req.secure,
      path: '/',
      maxAge: env.session_hours * 3600 * 1000,
    });
    res.json({ user: to_public_user(user) });
  }),
);

auth_router.post(
  '/logout',
  require_auth,
  async_handler((req, res) => {
    if (req.session_token) delete_session(req.session_token);
    res.clearCookie(SESSION_COOKIE_NAME, { path: '/' });
    res.json({ ok: true });
  }),
);

auth_router.get(
  '/me',
  require_auth,
  async_handler((req, res) => {
    res.json({ user: to_public_user(req.user as UserRow) });
  }),
);

const password_schema = z.object({
  current_password: z.string().min(1, 'Enter Your Current Password'),
  new_password: z.string().min(8, 'Use At Least 8 Characters').max(200),
});

auth_router.post(
  '/change_password',
  require_auth,
  async_handler((req, res) => {
    const input = parse_input(password_schema, req.body);
    const user = req.user as UserRow;
    if (!verify_password(input.current_password, user.password_hash)) {
      throw new AppError(400, 'Current Password Is Incorrect', 'validation_failed', { current_password: 'Current Password Is Incorrect' });
    }
    run_sql('UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?', hash_password(input.new_password), new Date().toISOString(), user.id);
    delete_user_sessions(user.id, req.session_token);
    log_activity(user.id, 'password_changed', 'user', user.id);
    res.json({ ok: true });
  }),
);

const profile_schema = z.object({
  full_name: z.string().trim().min(2, 'Enter Your Full Name').max(80, 'Use 80 Characters Or Fewer'),
  username: username_rule,
  email: optional_email,
});

auth_router.patch(
  '/profile',
  require_auth,
  async_handler((req, res) => {
    const input = parse_input(profile_schema, req.body);
    const user = req.user as UserRow;
    ensure_email_free(input.email, user.id);
    if (get_row('SELECT id FROM users WHERE username = ? AND id <> ?', input.username, user.id)) {
      throw new AppError(409, 'This Username Is Taken', 'validation_failed', { username: 'This Username Is Taken' });
    }
    run_sql('UPDATE users SET full_name = ?, username = ?, email = ?, updated_at = ? WHERE id = ?', input.full_name, input.username, input.email === '' ? null : input.email, new Date().toISOString(), user.id);
    log_activity(user.id, 'profile_updated', 'user', user.id);
    const row = get_row<UserRow>(`SELECT ${USER_COLUMNS} FROM users WHERE id = ?`, user.id) as UserRow;
    res.json({ user: to_public_user(row) });
  }),
);

const MAX_AVATAR_BYTES = 150_000;
const avatar_schema = z.object({ image: z.string({ message: 'Choose An Image' }).max(250_000, 'Image Is Too Large') });

function detect_image_mime(bytes: Buffer): string | null {
  if (bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg';
  if (bytes.length > 8 && bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png';
  if (bytes.length > 12 && bytes.subarray(0, 4).toString('ascii') === 'RIFF' && bytes.subarray(8, 12).toString('ascii') === 'WEBP') return 'image/webp';
  return null;
}

auth_router.put(
  '/avatar',
  require_auth,
  async_handler((req, res) => {
    const input = parse_input(avatar_schema, req.body);
    const fail = (message: string) => new AppError(400, message, 'validation_failed', { image: message });
    const match = /^data:image\/(?:jpeg|png|webp);base64,([A-Za-z0-9+/]+=*)$/.exec(input.image);
    if (!match) throw fail('Use A JPG, PNG Or WebP Image');
    const bytes = Buffer.from(match[1], 'base64');
    if (bytes.length > MAX_AVATAR_BYTES) throw fail('Image Is Too Large. Use One Under 150 KB');
    const mime = detect_image_mime(bytes);
    if (!mime) throw fail('This File Is Not A Valid Image');
    const user = req.user as UserRow;
    const now = new Date().toISOString();
    run_sql('UPDATE users SET avatar = ?, avatar_mime = ?, avatar_updated_at = ?, updated_at = ? WHERE id = ?', bytes as unknown as string, mime, now, now, user.id);
    log_activity(user.id, 'avatar_updated', 'user', user.id);
    const row = get_row<UserRow>(`SELECT ${USER_COLUMNS} FROM users WHERE id = ?`, user.id) as UserRow;
    res.json({ user: to_public_user(row) });
  }),
);

auth_router.delete(
  '/avatar',
  require_auth,
  async_handler((req, res) => {
    const user = req.user as UserRow;
    run_sql('UPDATE users SET avatar = NULL, avatar_mime = NULL, avatar_updated_at = NULL, updated_at = ? WHERE id = ?', new Date().toISOString(), user.id);
    const row = get_row<UserRow>(`SELECT ${USER_COLUMNS} FROM users WHERE id = ?`, user.id) as UserRow;
    res.json({ user: to_public_user(row) });
  }),
);

auth_router.get(
  '/avatar/:id',
  require_auth,
  async_handler((req, res) => {
    const row = get_row<{ avatar: Buffer | null; avatar_mime: string | null }>('SELECT avatar, avatar_mime FROM users WHERE id = ?', parse_id(req.params.id));
    if (!row?.avatar || !row.avatar_mime) throw new AppError(404, 'No Photo For This User', 'not_found');
    res.set({ 'Content-Type': row.avatar_mime, 'Cache-Control': 'private, max-age=86400', 'X-Content-Type-Options': 'nosniff' });
    res.send(Buffer.from(row.avatar));
  }),
);
