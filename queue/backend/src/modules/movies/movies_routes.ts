import type { FastifyInstance } from 'fastify';
import { parse_id, parse_input } from '../../shared/validators/common_schema.js';
import { require_role, require_user } from '../../core/middleware/authentication_middleware.js';
import { movie_create_schema, movie_update_schema, movies_query_schema } from './movies_schema.js';
import {
  create_movie,
  delete_movie,
  get_movie_row,
  list_movies,
  update_movie,
} from './movies_service.js';

export async function movies_routes(app: FastifyInstance): Promise<void> {
  app.get('/movies', async (request) => {
    require_user(request);
    return list_movies(parse_input(movies_query_schema, request.query));
  });

  app.get('/movies/:id', async (request) => {
    require_user(request);
    return { movie: get_movie_row(parse_id(request.params)) };
  });

  app.post('/movies', async (request, reply) => {
    require_role(request, 'handler');
    reply.status(201);
    return { movie: create_movie(parse_input(movie_create_schema, request.body)) };
  });

  app.patch('/movies/:id', async (request) => {
    require_role(request, 'handler');
    const id = parse_id(request.params);
    return { movie: update_movie(id, parse_input(movie_update_schema, request.body)) };
  });

  app.delete('/movies/:id', async (request) => {
    require_role(request, 'handler');
    delete_movie(parse_id(request.params));
    return { ok: true };
  });
}
