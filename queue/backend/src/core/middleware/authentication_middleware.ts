import type { FastifyInstance, FastifyRequest } from 'fastify';
import { db } from '../../infrastructure/database/database_connection.js';
import { hash_session_token } from '../../shared/utils/password_utils.js';
import { SESSION_COOKIE_NAME } from '../../config/environment.js';
import type { UserRole } from '../../shared/constants/domain_constants.js';
import { forbidden, unauthorized } from '../errors/app_error.js';

export interface AuthUser {
  id: number;
  username: string;
  email: string;
  role: UserRole;
  person_id: number | null;
}

declare module 'fastify' {
  interface FastifyRequest {
    user: AuthUser | null;
  }
}

interface SessionRow extends AuthUser {
  expires_at: string;
}

export function register_authentication(app: FastifyInstance): void {
  app.decorateRequest('user', null);
  app.addHook('onRequest', async (request) => {
    const token = request.cookies[SESSION_COOKIE_NAME];
    if (!token) return;
    const row = db
      .prepare(
        `SELECT u.id, u.username, u.email, u.role, u.person_id, s.expires_at
         FROM sessions s JOIN users u ON u.id = s.user_id
         WHERE s.token_hash = ?`,
      )
      .get(hash_session_token(token)) as SessionRow | undefined;
    if (!row || row.expires_at <= new Date().toISOString()) return;
    request.user = {
      id: row.id,
      username: row.username,
      email: row.email,
      role: row.role,
      person_id: row.person_id,
    };
  });
}

export function require_user(request: FastifyRequest): AuthUser {
  if (!request.user) throw unauthorized();
  return request.user;
}

export function require_role(request: FastifyRequest, ...roles: UserRole[]): AuthUser {
  const user = require_user(request);
  if (!roles.includes(user.role)) throw forbidden();
  return user;
}
