import crypto from 'node:crypto';
import { env } from '../config/env.js';
import { get_row, run_sql } from '../db/connection.js';
import type { UserRow } from '../types/index.js';
import { USER_COLUMNS } from './user_mapper.js';

function hash_token(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function create_session(user_id: number): { token: string; expires_at: Date } {
  const token = crypto.randomBytes(32).toString('hex');
  const expires_at = new Date(Date.now() + env.session_hours * 3600 * 1000);
  run_sql(
    'INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)',
    hash_token(token),
    user_id,
    expires_at.toISOString(),
    new Date().toISOString(),
  );
  return { token, expires_at };
}

export function find_session_user(token: string): UserRow | undefined {
  const row = get_row<UserRow & { expires_at: string }>(
    `SELECT ${USER_COLUMNS.split(', ').map((c) => `u.${c}`).join(', ')}, s.expires_at FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ?`,
    hash_token(token),
  );
  if (!row) return undefined;
  if (new Date(row.expires_at).getTime() <= Date.now()) {
    delete_session(token);
    return undefined;
  }
  return row;
}

export function delete_session(token: string): void {
  run_sql('DELETE FROM sessions WHERE token_hash = ?', hash_token(token));
}

export function delete_user_sessions(user_id: number, except_token?: string): void {
  if (except_token) {
    run_sql('DELETE FROM sessions WHERE user_id = ? AND token_hash <> ?', user_id, hash_token(except_token));
  } else {
    run_sql('DELETE FROM sessions WHERE user_id = ?', user_id);
  }
}

export function purge_expired_sessions(): void {
  run_sql('DELETE FROM sessions WHERE expires_at <= ?', new Date().toISOString());
}
