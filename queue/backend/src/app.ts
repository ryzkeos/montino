import Fastify from 'fastify';
import cors from '@fastify/cors';
import cookie from '@fastify/cookie';
import { register_authentication } from './core/middleware/authentication_middleware.js';
import { register_error_handling } from './core/middleware/error_middleware.js';
import { authentication_routes } from './modules/authentication/authentication_routes.js';
import { people_routes } from './modules/people/people_routes.js';
import { movies_routes } from './modules/movies/movies_routes.js';
import { bookings_routes } from './modules/bookings/bookings_routes.js';
import { queue_routes } from './modules/queue_entries/queue_routes.js';
import { dashboard_routes } from './modules/dashboard/dashboard_routes.js';

export async function build_app() {
  const app = Fastify({ logger: true, trustProxy: true });

  await app.register(cors, {
    origin: true,
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
  });
  await app.register(cookie);

  register_error_handling(app);
  register_authentication(app);

  app.get('/api/health', async () => ({ ok: true }));
  await app.register(
    async (api) => {
      await api.register(authentication_routes);
      await api.register(people_routes);
      await api.register(movies_routes);
      await api.register(bookings_routes);
      await api.register(queue_routes);
      await api.register(dashboard_routes);
    },
    { prefix: '/api' },
  );

  return app;
}
