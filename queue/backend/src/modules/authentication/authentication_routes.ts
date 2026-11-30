import type { FastifyInstance } from 'fastify';
import { parse_id, parse_input } from '../../shared/validators/common_schema.js';
import { SESSION_COOKIE_NAME } from '../../config/environment.js';
import { not_found } from '../../core/errors/app_error.js';
import { require_user } from '../../core/middleware/authentication_middleware.js';
import { account_schema, avatar_schema, login_schema, password_change_schema, signup_schema } from './authentication_schema.js';
import {
  change_password,
  clear_avatar,
  end_session,
  get_me,
  login,
  read_avatar,
  set_avatar,
  signup,
  start_session,
  update_account,
} from './authentication_service.js';

export async function authentication_routes(app: FastifyInstance): Promise<void> {
  app.post('/auth/signup', async (request, reply) => {
    const user = await signup(parse_input(signup_schema, request.body));
    start_session(request, reply, user.id);
    reply.status(201);
    return get_me(user);
  });

  app.post('/auth/login', async (request, reply) => {
    const user = await login(parse_input(login_schema, request.body));
    start_session(request, reply, user.id);
    return get_me(user);
  });

  app.post('/auth/logout', async (request, reply) => {
    end_session(request, reply);
    return { ok: true };
  });

  app.get('/auth/me', async (request) => get_me(require_user(request)));

  app.patch('/auth/account', async (request) => {
    const user = require_user(request);
    return get_me(update_account(user, parse_input(account_schema, request.body)));
  });

  app.post('/auth/password', async (request) => {
    const user = require_user(request);
    await change_password(user, request.cookies[SESSION_COOKIE_NAME], parse_input(password_change_schema, request.body));
    return { ok: true };
  });

  app.put('/auth/avatar', async (request) => {
    const user = require_user(request);
    set_avatar(user, parse_input(avatar_schema, request.body));
    return get_me(user);
  });

  app.delete('/auth/avatar', async (request) => {
    const user = require_user(request);
    clear_avatar(user);
    return get_me(user);
  });

  app.get('/avatars/:id', async (request, reply) => {
    require_user(request);
    const avatar = read_avatar(parse_id(request.params));
    if (!avatar) throw not_found('This photo was not found.');
    reply.header('Content-Type', avatar.mime);
    reply.header('Cache-Control', 'private, max-age=31536000, immutable');
    reply.header('X-Content-Type-Options', 'nosniff');
    return reply.send(avatar.data);
  });
}
