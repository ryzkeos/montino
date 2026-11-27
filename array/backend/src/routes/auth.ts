import { Router } from 'express';
import { z } from 'zod';
import { SESSION_COOKIE_NAME, env } from '../config/env.js';
import { get_row, run_sql } from '../db/connection.js';
import { require_auth } from '../middleware/auth.js';
import { AppError } from '../shared/app_error.js';
import { async_handler } from '../shared/async_handler.js';
import { parse_input } from '../shared/validate.js';
import { log_activity } from '../services/activity_log.js';
import { DUMMY_HASH, hash_password, verify_password } from '../services/password.js';
import { create_session, delete_session, delete_user_sessions } from '../services/session_service.js';
import { to_public_user } from '../services/user_mapper.js';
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
  username: z.string().trim().min(1, 'Enter Your Username').max(64),
  password: z.string().min(1, 'Enter Your Password').max(200),
});

auth_router.post(
  '/login',
  async_handler((req, res) => {
    const input = parse_input(login_schema, req.body);
    const username = input.username.toLowerCase();
    const key = `${req.ip}:${username}`;
    check_rate(key);
    const user = get_row<UserRow>('SELECT * FROM users WHERE username = ?', username);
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
