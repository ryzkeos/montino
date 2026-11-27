import type { FastifyInstance } from 'fastify';
import { parse_id, parse_input } from '../../shared/validators/common_schema.js';
import { require_role, require_user } from '../../core/middleware/authentication_middleware.js';
import { assign_schema, enqueue_schema, queue_query_schema } from './queue_schema.js';
import { assign_next, enqueue, leave_queue, list_queue } from './queue_service.js';

export async function queue_routes(app: FastifyInstance): Promise<void> {
  app.get('/queue', async (request) => {
    require_user(request);
    const query = parse_input(queue_query_schema, request.query);
    return list_queue(query.kind);
  });

  app.post('/queue/enqueue', async (request, reply) => {
    const user = require_user(request);
    reply.status(201);
    return { entry: enqueue(parse_input(enqueue_schema, request.body), user) };
  });

  app.post('/queue/assign', async (request) => {
    const user = require_role(request, 'handler');
    return assign_next(parse_input(assign_schema, request.body), user);
  });

  app.delete('/queue/:id', async (request) => {
    const user = require_user(request);
    leave_queue(parse_id(request.params), user);
    return { ok: true };
  });
}
