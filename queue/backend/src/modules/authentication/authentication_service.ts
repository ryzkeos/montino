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
import type { login_schema, signup_schema } from './authentication_schema.js';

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
  return {
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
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
