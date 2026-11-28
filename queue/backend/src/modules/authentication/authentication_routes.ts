import type { FastifyInstance } from 'fastify';
import { parse_input } from '../../shared/validators/common_schema.js';
import { require_user } from '../../core/middleware/authentication_middleware.js';
import { login_schema, signup_schema } from './authentication_schema.js';
import { end_session, get_me, login, signup, start_session } from './authentication_service.js';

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
}
