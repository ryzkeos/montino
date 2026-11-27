import type { FastifyInstance } from 'fastify';
import { parse_id, parse_input } from '../../shared/validators/common_schema.js';
import { require_role, require_user } from '../../core/middleware/authentication_middleware.js';
import {
  booking_create_schema,
  booking_update_schema,
  bookings_query_schema,
} from './bookings_schema.js';
import {
  create_booking,
  delete_booking,
  list_bookings,
  read_booking,
  update_booking,
} from './bookings_service.js';

export async function bookings_routes(app: FastifyInstance): Promise<void> {
  app.get('/bookings', async (request) => {
    const user = require_user(request);
    return list_bookings(parse_input(bookings_query_schema, request.query), user);
  });

  app.get('/bookings/:id', async (request) => {
    const user = require_user(request);
    return { booking: read_booking(parse_id(request.params), user) };
  });

  app.post('/bookings', async (request, reply) => {
    const user = require_role(request, 'handler');
    reply.status(201);
    return { booking: create_booking(parse_input(booking_create_schema, request.body), user) };
  });

  app.patch('/bookings/:id', async (request) => {
    const user = require_user(request);
    const id = parse_id(request.params);
    return { booking: update_booking(id, parse_input(booking_update_schema, request.body), user) };
  });

  app.delete('/bookings/:id', async (request) => {
    require_role(request, 'handler');
    delete_booking(parse_id(request.params));
    return { ok: true };
  });
}
