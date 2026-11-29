import type { FastifyReply, FastifyRequest } from 'fastify';
import { db } from '../../infrastructure/database/database_connection.js';
import { ENV, SESSION_COOKIE_NAME } from '../../config/environment.js';
import {
  create_session_token,
  hash_password,
  hash_session_token,
  verify_password,
} from '../../shared/utils/password_utils.js';
import { conflict, unauthorized } from '../../core/errors/app_error.js';
import type { AuthUser } from '../../core/middleware/authentication_middleware.js';
import type { UserRole } from '../../shared/constants/domain_constants.js';
import { get_person_row, person_view } from '../people/people_service.js';
import type { z } from 'zod';
import type { account_schema, avatar_schema, login_schema, password_change_schema, signup_schema } from './authentication_schema.js';
import { avatar_url_for_user, decode_avatar } from '../../shared/utils/avatar_utils.js';
import { validation_error } from '../../core/errors/app_error.js';

interface UserRow {
  id: number;
  username: string;
  email: string;
  password_hash: string;
  role: UserRole;
  person_id: number | null;
}

function to_auth_user(row: UserRow): AuthUser {
  return {
    id: row.id,
    username: row.username,
    email: row.email,
    role: row.role,
    person_id: row.person_id,
  };
}

export function start_session(request: FastifyRequest, reply: FastifyReply, user_id: number): void {
  const token = create_session_token();
  const max_age = ENV.SESSION_DAYS * 24 * 60 * 60;
  const expires_at = new Date(Date.now() + max_age * 1000).toISOString();
  db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)').run(
    hash_session_token(token),
    user_id,
    expires_at,
  );
  reply.setCookie(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: request.protocol === 'https',
    path: '/',
    maxAge: max_age,
  });
}

export function end_session(request: FastifyRequest, reply: FastifyReply): void {
  const token = request.cookies[SESSION_COOKIE_NAME];
  if (token) db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(hash_session_token(token));
  reply.clearCookie(SESSION_COOKIE_NAME, { path: '/' });
}

export async function signup(input: z.infer<typeof signup_schema>): Promise<AuthUser> {
  const taken_username = db.prepare('SELECT 1 FROM users WHERE username = ?').get(input.username);
  if (taken_username) throw conflict('This username is taken.', { username: 'This username is taken' });
  const taken_email =
    db.prepare('SELECT 1 FROM users WHERE email = ?').get(input.email) ||
    db.prepare('SELECT 1 FROM people WHERE lower(email) = ?').get(input.email);
  if (taken_email) throw conflict('This email is already used.', { email: 'This email is already used' });

  const password_hash = await hash_password(input.password);
  const create = db.transaction(() => {
    const person = db
      .prepare('INSERT INTO people (kind, first_name, last_name, email) VALUES (?, ?, ?, ?)')
      .run(input.kind, input.first_name, input.last_name, input.email);
    const user = db
      .prepare(
        'INSERT INTO users (username, email, password_hash, role, person_id) VALUES (?, ?, ?, ?, ?)',
      )
      .run(input.username, input.email, password_hash, input.kind, Number(person.lastInsertRowid));
    return Number(user.lastInsertRowid);
  });
  const user_id = create();
  const row = db.prepare('SELECT * FROM users WHERE id = ?').get(user_id) as UserRow;
  return to_auth_user(row);
}

export async function login(input: z.infer<typeof login_schema>): Promise<AuthUser> {
  const row = db
    .prepare('SELECT * FROM users WHERE username = ? OR email = ?')
    .get(input.username, input.username) as UserRow | undefined;
  const valid = row ? await verify_password(input.password, row.password_hash) : false;
  if (!row || !valid) throw unauthorized('Username or password is wrong.');
  return to_auth_user(row);
}

export function get_me(user: AuthUser) {
  const person = user.person_id ? get_person_row(user.person_id) : null;
  const account = db.prepare('SELECT display_name FROM users WHERE id = ?').get(user.id) as { display_name: string | null } | undefined;
  return {
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      display_name: account?.display_name ?? null,
      avatar_url: avatar_url_for_user(user.id),
      person: person ? person_view(person, user) : null,
    },
  };
}

export async function ensure_handler_account(log: { warn: (message: string) => void }): Promise<void> {
  const existing = db.prepare("SELECT 1 FROM users WHERE role = 'handler' LIMIT 1").get();
  if (existing) return;
  const password_hash = await hash_password(ENV.HANDLER_PASSWORD);
  db.prepare(
    "INSERT INTO users (username, email, password_hash, role, person_id) VALUES (?, ?, ?, 'handler', NULL)",
  ).run(ENV.HANDLER_USERNAME, ENV.HANDLER_EMAIL, password_hash);
  log.warn(`handler account created: username "${ENV.HANDLER_USERNAME}". change the password in .env`);
}

export function update_account(user: AuthUser, input: z.infer<typeof account_schema>): AuthUser {
  const taken_username = db.prepare('SELECT 1 FROM users WHERE username = ? AND id != ?').get(input.username, user.id);
  if (taken_username) throw conflict('This username is taken.', { username: 'This username is taken' });
  const taken_email =
    db.prepare('SELECT 1 FROM users WHERE email = ? AND id != ?').get(input.email, user.id) ||
    db.prepare('SELECT 1 FROM people WHERE lower(email) = ? AND id != ?').get(input.email, user.person_id ?? 0);
  if (taken_email) throw conflict('This email is already used.', { email: 'This email is already used' });
  db.transaction(() => {
    db.prepare('UPDATE users SET username = ?, email = ? WHERE id = ?').run(input.username, input.email, user.id);
    if (user.person_id) {
      db.prepare("UPDATE people SET email = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = ?").run(
        input.email,
        user.person_id,
      );
    }
  })();
  return { ...user, username: input.username, email: input.email };
}

export async function change_password(
  user: AuthUser,
  current_token: string | undefined,
  input: z.infer<typeof password_change_schema>,
): Promise<void> {
  const row = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(user.id) as { password_hash: string } | undefined;
  const valid = row ? await verify_password(input.current_password, row.password_hash) : false;
  if (!valid) throw validation_error('The current password is wrong.', { current_password: 'The current password is wrong' });
  const password_hash = await hash_password(input.new_password);
  db.transaction(() => {
    db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(password_hash, user.id);
    db.prepare('DELETE FROM sessions WHERE user_id = ? AND token_hash != ?').run(
      user.id,
      current_token ? hash_session_token(current_token) : '',
    );
  })();
}

export function set_avatar(user: AuthUser, input: z.infer<typeof avatar_schema>): void {
  const decoded = decode_avatar(input.image);
  if (!decoded) {
    throw validation_error('This photo cannot be used. Pick a JPEG, PNG, or WebP image under 400 KB.', {
      image: 'Pick a JPEG, PNG, or WebP photo',
    });
  }
  db.prepare("UPDATE users SET avatar_data = ?, avatar_mime = ?, avatar_updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = ?").run(
    decoded.data,
    decoded.mime,
    user.id,
  );
}

export function clear_avatar(user: AuthUser): void {
  db.prepare('UPDATE users SET avatar_data = NULL, avatar_mime = NULL, avatar_updated_at = NULL WHERE id = ?').run(user.id);
}

export function read_avatar(user_id: number): { mime: string; data: Buffer } | null {
  const row = db.prepare('SELECT avatar_data, avatar_mime FROM users WHERE id = ? AND avatar_data IS NOT NULL').get(user_id) as
    | { avatar_data: Buffer; avatar_mime: string }
    | undefined;
  return row ? { mime: row.avatar_mime, data: row.avatar_data } : null;
}
