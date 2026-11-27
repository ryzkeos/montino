import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { require_user } from '../../core/middleware/authentication_middleware.js';
import { date_string, parse_input } from '../../shared/validators/common_schema.js';
import { utc_today } from '../../shared/utils/date_utils.js';
import { get_dashboard } from './dashboard_service.js';

const dashboard_query_schema = z.object({ today: date_string.optional() });

export async function dashboard_routes(app: FastifyInstance): Promise<void> {
  app.get('/dashboard', async (request) => {
    const user = require_user(request);
    const query = parse_input(dashboard_query_schema, request.query);
    return get_dashboard(user, query.today ?? utc_today());
  });
}
