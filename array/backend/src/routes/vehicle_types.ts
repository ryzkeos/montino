import { Router } from 'express';
import { z } from 'zod';
import { all_rows, get_row, run_sql } from '../db/connection.js';
import { require_auth, require_role } from '../middleware/auth.js';
import { AppError } from '../shared/app_error.js';
import { async_handler } from '../shared/async_handler.js';
import { parse_id, parse_input } from '../shared/validate.js';
import { log_activity } from '../services/activity_log.js';
import type { VehicleTypeRow } from '../types/index.js';

export const vehicle_types_router = Router();
vehicle_types_router.use(require_auth);

function to_item(row: VehicleTypeRow) {
  return { ...row, is_active: row.is_active === 1 };
}

const money = z.number({ message: 'Enter A Number' }).int('Use Whole Centavos').min(0, 'Cannot Be Negative').max(100000000);

const body_schema = z.object({
  code: z.string().trim().toLowerCase().min(2, 'Use At Least 2 Characters').max(20).regex(/^[a-z0-9_]+$/, 'Use Letters, Numbers Or Underscore'),
  name: z.string().trim().min(2, 'Enter The Name').max(40),
  initial_hours: z.number({ message: 'Enter A Number' }).int('Use A Whole Number').min(1, 'Use At Least 1 Hour').max(24),
  initial_fee: money,
  succeeding_fee: money,
  daily_max: money,
  is_active: z.boolean().default(true),
});

function ensure_unique(code: string, name: string, except_id: number): void {
  if (get_row('SELECT id FROM vehicle_types WHERE code = ? AND id <> ?', code, except_id)) {
    throw new AppError(409, 'This Code Is Already Used', 'validation_failed', { code: 'This Code Is Already Used' });
  }
  if (get_row('SELECT id FROM vehicle_types WHERE LOWER(name) = LOWER(?) AND id <> ?', name, except_id)) {
    throw new AppError(409, 'This Name Is Already Used', 'validation_failed', { name: 'This Name Is Already Used' });
  }
}

vehicle_types_router.get(
  '/',
  async_handler((_req, res) => {
    res.json({ items: all_rows<VehicleTypeRow>('SELECT * FROM vehicle_types ORDER BY id').map(to_item) });
  }),
);

vehicle_types_router.post(
  '/',
  require_role('admin'),
  async_handler((req, res) => {
    const input = parse_input(body_schema, req.body);
    ensure_unique(input.code, input.name, 0);
    const now = new Date().toISOString();
    const created = run_sql(
      `INSERT INTO vehicle_types (code, name, initial_hours, initial_fee, succeeding_fee, daily_max, is_active, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      input.code, input.name, input.initial_hours, input.initial_fee, input.succeeding_fee, input.daily_max, input.is_active ? 1 : 0, now, now,
    );
    log_activity(req.user!.id, 'vehicle_type_created', 'vehicle_type', created.id, input.name);
    res.status(201).json({ item: to_item(get_row<VehicleTypeRow>('SELECT * FROM vehicle_types WHERE id = ?', created.id) as VehicleTypeRow) });
  }),
);

vehicle_types_router.patch(
  '/:id',
  require_role('admin'),
  async_handler((req, res) => {
    const id = parse_id(req.params.id);
    const input = parse_input(body_schema, req.body);
    if (!get_row('SELECT id FROM vehicle_types WHERE id = ?', id)) throw new AppError(404, 'Vehicle Type Not Found', 'not_found');
    ensure_unique(input.code, input.name, id);
    run_sql(
      `UPDATE vehicle_types SET code = ?, name = ?, initial_hours = ?, initial_fee = ?, succeeding_fee = ?, daily_max = ?, is_active = ?, updated_at = ? WHERE id = ?`,
      input.code, input.name, input.initial_hours, input.initial_fee, input.succeeding_fee, input.daily_max, input.is_active ? 1 : 0, new Date().toISOString(), id,
    );
    log_activity(req.user!.id, 'vehicle_type_updated', 'vehicle_type', id, input.name);
    res.json({ item: to_item(get_row<VehicleTypeRow>('SELECT * FROM vehicle_types WHERE id = ?', id) as VehicleTypeRow) });
  }),
);
