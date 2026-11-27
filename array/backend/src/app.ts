import cookie_parser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import { error_handler, not_found_handler } from './middleware/error_handler.js';
import { activity_router } from './routes/activity.js';
import { areas_router } from './routes/areas.js';
import { auth_router } from './routes/auth.js';
import { dashboard_router } from './routes/dashboard.js';
import { payments_router } from './routes/payments.js';
import { settings_router } from './routes/settings.js';
import { tickets_router } from './routes/tickets.js';
import { users_router } from './routes/users.js';
import { vehicle_types_router } from './routes/vehicle_types.js';

export function create_app(): express.Express {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', true);
  app.use(cors({ origin: true, credentials: true }));
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'no-store');
    next();
  });
  app.use(express.json({ limit: '100kb' }));
  app.use(cookie_parser());

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });
  app.use('/api/auth', auth_router);
  app.use('/api/users', users_router);
  app.use('/api/vehicle_types', vehicle_types_router);
  app.use('/api/areas', areas_router);
  app.use('/api/tickets', tickets_router);
  app.use('/api/payments', payments_router);
  app.use('/api/dashboard', dashboard_router);
  app.use('/api/settings', settings_router);
  app.use('/api/activity', activity_router);

  app.use(not_found_handler);
  app.use(error_handler);
  return app;
}
