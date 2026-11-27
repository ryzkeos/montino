import type { FastifyInstance } from 'fastify';
import { parse_id, parse_input } from '../../shared/validators/common_schema.js';
import { require_role, require_user } from '../../core/middleware/authentication_middleware.js';
import { people_query_schema, person_create_schema, person_update_schema } from './people_schema.js';
import {
  create_person,
  delete_person,
  get_person_row,
  list_people,
  person_view,
  update_person,
} from './people_service.js';

export async function people_routes(app: FastifyInstance): Promise<void> {
  app.get('/people', async (request) => {
    const user = require_user(request);
    return list_people(parse_input(people_query_schema, request.query), user);
  });

  app.get('/people/:id', async (request) => {
    const user = require_user(request);
    return { person: person_view(get_person_row(parse_id(request.params)), user) };
  });

  app.post('/people', async (request, reply) => {
    const user = require_role(request, 'handler');
    reply.status(201);
    return { person: create_person(parse_input(person_create_schema, request.body), user) };
  });

  app.patch('/people/:id', async (request) => {
    const user = require_user(request);
    const id = parse_id(request.params);
    return { person: update_person(id, parse_input(person_update_schema, request.body), user) };
  });

  app.delete('/people/:id', async (request) => {
    require_role(request, 'handler');
    delete_person(parse_id(request.params));
    return { ok: true };
  });
}
